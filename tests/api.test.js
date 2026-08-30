process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_key_123456789';
require('dotenv').config();

const assert = require('assert');
const http = require('http');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { calculatePriority } = require('../src/utils/priorityCalculator');
const { convertComplaintsToCSV } = require('../src/utils/csvExporter');
const { generateOfficerBriefing } = require('../src/config/ai');

// In-Memory storage for testing controllers & routes without external DB dependency
const inMemoryUsers = [];
const inMemoryComplaints = [];

const User = require('../src/models/User');
const Complaint = require('../src/models/Complaint');

// Patch User model methods for mock testing
User.findOne = function (query) {
  return {
    select: function () {
      const email = query.email;
      const found = inMemoryUsers.find((u) => u.email === email);
      if (!found) return Promise.resolve(null);
      return Promise.resolve(found);
    },
    then: function (resolve) {
      const email = query.email;
      const found = inMemoryUsers.find((u) => u.email === email);
      if (!found) return resolve(null);
      return resolve(found);
    },
  };
};

User.findById = function (id) {
  const idStr = (id._id || id.id || id || '').toString();
  const found = inMemoryUsers.find((u) => (u._id || u.id || '').toString() === idStr);
  if (!found) return Promise.resolve(null);
  return Promise.resolve(found);
};

User.create = async function (data) {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(data.password, salt);
  const newUser = {
    _id: new mongoose.Types.ObjectId(),
    name: data.name,
    email: data.email,
    password: hashedPassword,
    role: data.role || 'citizen',
    department: data.department || 'General Civic Administration',
    createdAt: new Date(),
    updatedAt: new Date(),
    comparePassword: async (candidate) => bcrypt.compare(candidate, hashedPassword),
    toJSON: function () {
      const c = { ...this };
      delete c.password;
      c.id = this._id.toString();
      return c;
    },
  };
  newUser.id = newUser._id.toString();
  inMemoryUsers.push(newUser);
  return newUser;
};

// Helper for Complaint documents
function createComplaintDoc(data) {
  const doc = {
    _id: data._id || new mongoose.Types.ObjectId(),
    title: data.title,
    description: data.description,
    category: data.category,
    area: data.area,
    imageUrl: data.imageUrl || null,
    status: data.status || 'pending',
    upvotes: data.upvotes || 0,
    upvotedBy: (data.upvotedBy || []).map((id) => (id._id || id).toString()),
    createdBy: data.createdBy,
    assignedOfficer: data.assignedOfficer || null,
    officerRemark: data.officerRemark || '',
    officerRemarkUpdatedAt: data.officerRemarkUpdatedAt || null,
    feedbackPending: data.feedbackPending || false,
    feedbackGiven: data.feedbackGiven || false,
    feedbackRating: data.feedbackRating || null,
    feedbackComment: data.feedbackComment || '',
    feedbackSubmittedAt: data.feedbackSubmittedAt || null,
    createdAt: data.createdAt || new Date(),
    updatedAt: data.updatedAt || new Date(),
  };

  const methods = {
    populate: async function (path, fields) {
      if (path === 'createdBy') {
        const creatorId = (doc.createdBy._id || doc.createdBy.id || doc.createdBy).toString();
        const u = inMemoryUsers.find((user) => user._id.toString() === creatorId);
        if (u) {
          doc.createdBy = { _id: u._id, name: u.name, email: u.email, role: u.role };
        }
      }
      if (path === 'assignedOfficer' && doc.assignedOfficer) {
        const offId = (doc.assignedOfficer._id || doc.assignedOfficer.id || doc.assignedOfficer).toString();
        const o = inMemoryUsers.find((user) => user._id.toString() === offId);
        if (o) {
          doc.assignedOfficer = { _id: o._id, name: o.name, department: o.department };
        }
      }
      return this;
    },
    save: async function () {
      const idx = inMemoryComplaints.findIndex((c) => c._id.toString() === doc._id.toString());
      if (idx !== -1) {
        inMemoryComplaints[idx] = Object.assign(inMemoryComplaints[idx], doc);
      }
      return this;
    },
    toJSON: function () {
      const priorityInfo = calculatePriority(doc.upvotes, doc.createdAt);
      const pojo = {
        ...doc,
        id: doc._id.toString(),
        priority: priorityInfo.level,
        priorityScore: priorityInfo.score,
        daysSinceCreated: priorityInfo.daysSinceCreated,
      };
      delete pojo.populate;
      delete pojo.save;
      delete pojo.toJSON;
      return pojo;
    },
  };

  doc.id = doc._id.toString();
  return Object.assign(doc, methods);
}

Complaint.create = async function (data) {
  const doc = createComplaintDoc(data);
  inMemoryComplaints.push(doc);
  return doc;
};

Complaint.findById = function (id) {
  const idStr = (id._id || id.id || id || '').toString();
  const found = inMemoryComplaints.find((c) => c._id.toString() === idStr);
  if (!found) {
    return {
      populate: () => ({
        populate: () => Promise.resolve(null),
        then: (resolve) => resolve(null),
      }),
      then: (resolve) => resolve(null),
    };
  }
  return {
    populate: function (path) {
      found.populate(path);
      return {
        populate: function (path2) {
          found.populate(path2);
          return Promise.resolve(found);
        },
        then: (resolve) => resolve(found),
      };
    },
    then: (resolve) => resolve(found),
  };
};

Complaint.find = function (filter = {}) {
  let list = inMemoryComplaints.map((c) => createComplaintDoc(c));

  // Apply filters
  if (filter.createdBy) {
    const creatorFilterId = (filter.createdBy._id || filter.createdBy.id || filter.createdBy).toString();
    list = list.filter((c) => (c.createdBy._id || c.createdBy.id || c.createdBy).toString() === creatorFilterId);
  }
  if (filter.category && filter.category.$in) {
    list = list.filter((c) => filter.category.$in.some((regex) => regex.test(c.category)));
  }
  if (filter.status && filter.status.$in) {
    list = list.filter((c) => filter.status.$in.includes(c.status));
  }
  if (filter.area && filter.area.$regex) {
    list = list.filter((c) => filter.area.$regex.test(c.area));
  }
  if (filter.$or) {
    list = list.filter((c) => {
      return filter.$or.some((condition) => {
        if (condition.title && condition.title.test(c.title)) return true;
        if (condition.description && condition.description.test(c.description)) return true;
        if (condition.area && condition.area.test(c.area)) return true;
        return false;
      });
    });
  }

  // Populate helper chain
  const chain = {
    populate: function (path, fields) {
      list.forEach((doc) => {
        doc.populate(path, fields);
      });
      return chain;
    },
    sort: function (sortOpt) {
      if (sortOpt.createdAt === -1) {
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else if (sortOpt.createdAt === 1) {
        list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      } else if (sortOpt.upvotes === -1) {
        list.sort((a, b) => b.upvotes - a.upvotes);
      }
      return chain;
    },
    skip: function () {
      return chain;
    },
    limit: function () {
      return chain;
    },
    then: function (resolve) {
      return resolve(list);
    },
  };

  return chain;
};

Complaint.countDocuments = async function () {
  return inMemoryComplaints.length;
};

// Import Express application
const app = require('../server');

let server;
let baseUrl;

async function request(path, options = {}) {
  const url = `${baseUrl}${path}`;
  const response = await fetch(url, options);
  let data;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }
  return {
    status: response.status,
    headers: response.headers,
    data,
  };
}

async function runTests() {
  console.log('========================================================');
  console.log(' 🏛️ Citizen Complaint Portal Backend API Test Suite   ');
  console.log('========================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      process.stdout.write(`  ▶ Testing: ${name}... `);
      await fn();
      console.log('✓ PASSED');
      passed++;
    } catch (err) {
      console.log('✗ FAILED');
      console.error(`    Error: ${err.message}`);
      if (err.stack) {
        console.error(`    Stack: ${err.stack.split('\n')[1]}`);
      }
      failed++;
    }
  }

  // Start HTTP server on dynamic test port
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  baseUrl = `http://localhost:${port}`;
  console.log(`[Test Server] Listening at ${baseUrl}\n`);

  let citizenToken = '';
  let officerToken = '';
  let createdComplaintId = '';

  try {
    // 1. Health & Root
    await test('GET /api/health - Health check endpoint', async () => {
      const res = await request('/api/health');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.status, 'healthy');
      assert.strictEqual(res.data.service, 'Citizen Complaint Portal API');
    });

    await test('GET / - API documentation root directory', async () => {
      const res = await request('/');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.version, '1.0.0');
      assert.ok(res.data.documentation.complaints);
    });

    // 2. Auth: Citizen Signup
    await test('POST /api/auth/signup - Citizen Registration', async () => {
      const res = await request('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Alex Rivera',
          email: 'citizen@example.com',
          password: 'password123',
          role: 'citizen',
        }),
      });

      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.data.success, true);
      assert.strictEqual(res.data.user.email, 'citizen@example.com');
      assert.strictEqual(res.data.user.role, 'citizen');
      assert.ok(res.data.token);
      citizenToken = res.data.token;
    });

    // 3. Auth: Officer Signup
    await test('POST /api/auth/signup - Officer Registration', async () => {
      const res = await request('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Officer Sarah Jenkins',
          email: 'officer@civic.gov',
          password: 'password123',
          role: 'officer',
          department: 'Road Works & Infrastructure',
        }),
      });

      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.data.success, true);
      assert.strictEqual(res.data.user.email, 'officer@civic.gov');
      assert.strictEqual(res.data.user.role, 'officer');
      assert.ok(res.data.token);
      officerToken = res.data.token;
    });

    // 4. Auth: Prevent Duplicate Email
    await test('POST /api/auth/signup - Reject duplicate email', async () => {
      const res = await request('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Duplicate Citizen',
          email: 'citizen@example.com',
          password: 'password123',
        }),
      });

      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.data.success, false);
    });

    // 5. Auth: Login & Verify Profile
    await test('POST /api/auth/login - Authentication & JWT generation', async () => {
      const res = await request('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'citizen@example.com',
          password: 'password123',
        }),
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.success, true);
      assert.ok(res.data.token);
    });

    await test('GET /api/auth/me - Protected Profile Verification', async () => {
      const res = await request('/api/auth/me', {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.user.email, 'citizen@example.com');
    });

    // 6. Complaint Submission
    await test('POST /api/complaints - Submit complaint with priority calculation', async () => {
      const res = await request('/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          title: 'Deep hazardous potholes on Main Boulevard',
          description: 'Large potholes extending across two lanes in front of school.',
          category: 'Road',
          area: 'Sector G-9',
        }),
      });

      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.data.success, true);
      assert.strictEqual(res.data.data.category, 'Road');
      assert.strictEqual(res.data.data.area, 'Sector G-9');
      assert.strictEqual(res.data.data.priority, 'Low');
      createdComplaintId = res.data.data._id || res.data.data.id;
      assert.ok(createdComplaintId);
    });

    // 7. Duplicate Check Endpoint
    await test('GET /api/complaints - Duplicate Complaint Detection query', async () => {
      const res = await request(
        '/api/complaints?category=Road&area=Sector G-9&status=pending,in-progress'
      );

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.success, true);
      assert.ok(res.data.count >= 1);
      assert.strictEqual(res.data.data[0].category, 'Road');
      assert.strictEqual(res.data.data[0].area, 'Sector G-9');
    });

    // 8. View My Complaints
    await test('GET /api/complaints/mine - Citizen retrieves their complaints', async () => {
      const res = await request('/api/complaints/mine', {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.count, 1);
      assert.strictEqual(res.data.data[0].title, 'Deep hazardous potholes on Main Boulevard');
    });

    // 9. Upvote & Toggle
    await test('PATCH /api/complaints/:id/upvote - Upvote and Toggle', async () => {
      // 1st Upvote by Officer
      const upRes = await request(`/api/complaints/${createdComplaintId}/upvote`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${officerToken}` },
      });

      assert.strictEqual(upRes.status, 200);
      assert.strictEqual(upRes.data.data.upvotes, 1);
      assert.strictEqual(upRes.data.data.hasUpvoted, true);

      // 2nd Upvote by same user -> Toggle off
      const toggleRes = await request(`/api/complaints/${createdComplaintId}/upvote`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${officerToken}` },
      });

      assert.strictEqual(toggleRes.status, 200);
      assert.strictEqual(toggleRes.data.data.upvotes, 0);
      assert.strictEqual(toggleRes.data.data.hasUpvoted, false);

      // Upvote again to retain vote
      await request(`/api/complaints/${createdComplaintId}/upvote`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${officerToken}` },
      });
    });

    // 10. Role Guard on Status Update
    await test('PATCH /api/complaints/:id/status - Reject non-officer status updates (403)', async () => {
      const res = await request(`/api/complaints/${createdComplaintId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          status: 'in-progress',
          officerRemark: 'Attempted by citizen',
        }),
      });

      assert.strictEqual(res.status, 403);
    });

    // 11. Officer Status Update & Remark
    await test('PATCH /api/complaints/:id/status - Officer updates status & remark', async () => {
      const res = await request(`/api/complaints/${createdComplaintId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${officerToken}`,
        },
        body: JSON.stringify({
          status: 'in-progress',
          officerRemark: 'Road repair team assigned. Scheduled for Thursday.',
        }),
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.data.status, 'in-progress');
      assert.strictEqual(res.data.data.officerRemark, 'Road repair team assigned. Scheduled for Thursday.');
    });

    // 12. Officer Resolves Complaint -> feedbackPending: true
    await test('PATCH /api/complaints/:id/status - Resolving triggers feedbackPending', async () => {
      const res = await request(`/api/complaints/${createdComplaintId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${officerToken}`,
        },
        body: JSON.stringify({
          status: 'resolved',
          officerRemark: 'Road repaved and asphalt cured.',
        }),
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.data.status, 'resolved');
      assert.strictEqual(res.data.data.feedbackPending, true);
    });

    // 13. Citizen Feedback Loop
    await test('PATCH /api/complaints/:id/feedback - Citizen submits rating & comment', async () => {
      const res = await request(`/api/complaints/${createdComplaintId}/feedback`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          rating: 5,
          feedbackComment: 'Excellent job, fixed very quickly!',
        }),
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.data.feedbackRating, 5);
      assert.strictEqual(res.data.data.feedbackGiven, true);
      assert.strictEqual(res.data.data.feedbackPending, false);
    });

    // 14. Complaint Stats
    await test('GET /api/complaints/stats - Aggregated Metrics', async () => {
      const res = await request('/api/complaints/stats');

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.stats.total, 1);
      assert.strictEqual(res.data.stats.resolved, 1);
      assert.strictEqual(res.data.stats.satisfaction.averageRating, 5);
    });

    // 15. CSV Export
    await test('GET /api/complaints/export - Officer CSV Download', async () => {
      const res = await request('/api/complaints/export', {
        headers: { Authorization: `Bearer ${officerToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.ok(res.headers.get('content-type').includes('text/csv'));
      assert.ok(res.data.includes('Deep hazardous potholes'));
      assert.ok(res.data.includes('Sector G-9'));
    });

    // 16. AI Daily Briefing
    await test('POST /api/ai/officer-summary - Officer AI Daily Briefing', async () => {
      const res = await request('/api/ai/officer-summary', {
        method: 'POST',
        headers: { Authorization: `Bearer ${officerToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.success, true);
      assert.ok(typeof res.data.summary === 'string');
      assert.ok(res.data.summary.length > 20);
      console.log(`\n    [AI Briefing Preview]: "${res.data.summary.substring(0, 110)}..."`);
    });

  } finally {
    if (server) {
      server.close();
    }
  }

  console.log('\n========================================================');
  console.log(` 🏆 Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('========================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch((err) => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
