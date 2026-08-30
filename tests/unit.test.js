const assert = require('assert');
const { calculatePriority } = require('../src/utils/priorityCalculator');
const { convertComplaintsToCSV } = require('../src/utils/csvExporter');
const { generateOfficerBriefing } = require('../src/config/ai');

console.log('====================================================');
console.log(' Running Unit Tests for Citizen Complaint Logic    ');
console.log('====================================================\n');

let passed = 0;
let failed = 0;

function runTest(name, fn) {
  try {
    process.stdout.write(`  ▶ Testing: ${name}... `);
    fn();
    console.log('✓ PASSED');
    passed++;
  } catch (err) {
    console.log('✗ FAILED');
    console.error(`    Error: ${err.message}`);
    failed++;
  }
}

async function runAsyncTest(name, fn) {
  try {
    process.stdout.write(`  ▶ Testing: ${name}... `);
    await fn();
    console.log('✓ PASSED');
    passed++;
  } catch (err) {
    console.log('✗ FAILED');
    console.error(`    Error: ${err.message}`);
    failed++;
  }
}

async function main() {
  // Test 1: Priority Calculation Formulas
  runTest('Priority Tier: Low (Score < 5)', () => {
    // 0 upvotes, created today -> Score = 0
    const res = calculatePriority(0, new Date());
    assert.strictEqual(res.score, 0);
    assert.strictEqual(res.level, 'Low');

    // 2 upvotes, created today -> Score = 4
    const res2 = calculatePriority(2, new Date());
    assert.strictEqual(res2.score, 4);
    assert.strictEqual(res2.level, 'Low');
  });

  runTest('Priority Tier: Medium (5 <= Score <= 15)', () => {
    // 3 upvotes, created 2 days ago -> Score = 3*2 + 2 = 8
    const date2DaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    const res = calculatePriority(3, date2DaysAgo);
    assert.strictEqual(res.score, 8);
    assert.strictEqual(res.level, 'Medium');

    // 7 upvotes, created 1 day ago -> Score = 7*2 + 1 = 15
    const date1DayAgo = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000);
    const res2 = calculatePriority(7, date1DayAgo);
    assert.strictEqual(res2.score, 15);
    assert.strictEqual(res2.level, 'Medium');
  });

  runTest('Priority Tier: High (16 <= Score <= 30)', () => {
    // 8 upvotes, created today -> Score = 16
    const res = calculatePriority(8, new Date());
    assert.strictEqual(res.score, 16);
    assert.strictEqual(res.level, 'High');

    // 12 upvotes, created 5 days ago -> Score = 12*2 + 5 = 29
    const date5DaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
    const res2 = calculatePriority(12, date5DaysAgo);
    assert.strictEqual(res2.score, 29);
    assert.strictEqual(res2.level, 'High');
  });

  runTest('Priority Tier: Critical (Score > 30)', () => {
    // 16 upvotes, created today -> Score = 32
    const res = calculatePriority(16, new Date());
    assert.strictEqual(res.score, 32);
    assert.strictEqual(res.level, 'Critical');

    // 20 upvotes, created 10 days ago -> Score = 20*2 + 10 = 50
    const date10DaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000);
    const res2 = calculatePriority(20, date10DaysAgo);
    assert.strictEqual(res2.score, 50);
    assert.strictEqual(res2.level, 'Critical');
  });

  // Test 2: CSV Exporter
  runTest('CSV Exporter generates valid headers and escaped row content', () => {
    const mockComplaints = [
      {
        _id: '507f1f77bcf86cd799439011',
        title: 'Huge Pothole on Main St, near "City Mall"',
        category: 'Road',
        area: 'Sector G-9',
        status: 'in-progress',
        priority: 'High',
        priorityScore: 22,
        upvotes: 10,
        createdBy: { name: 'John Doe', email: 'john@example.com' },
        createdAt: new Date('2026-08-25T10:00:00Z'),
        updatedAt: new Date('2026-08-26T12:00:00Z'),
        officerRemark: 'Work crew assigned',
        feedbackRating: 4,
        feedbackComment: 'Good work',
      },
    ];

    const csvOutput = convertComplaintsToCSV(mockComplaints);
    assert.ok(csvOutput.includes('Complaint ID'));
    assert.ok(csvOutput.includes('Priority Level'));
    assert.ok(csvOutput.includes('Huge Pothole on Main St'));
    assert.ok(csvOutput.includes('Sector G-9'));
    assert.ok(csvOutput.includes('John Doe'));
    assert.ok(csvOutput.includes('Work crew assigned'));
  });

  // Test 3: AI Briefing Generator (Heuristic Engine)
  await runAsyncTest('AI Briefing Generator creates comprehensive summary from stats', async () => {
    const mockStats = {
      total: 12,
      pending: 5,
      inProgress: 4,
      resolved: 3,
      overdue: 2,
      newToday: 4,
      critical: 2,
      high: 3,
      categoryCounts: { Road: 6, Garbage: 4, Water: 2 },
      topAreas: [{ area: 'Sector G-9', complaints: 5, upvotes: 24 }],
      satisfaction: { averageRating: 4.8, totalRatings: 3 },
    };

    const briefing = await generateOfficerBriefing(mockStats);
    assert.ok(briefing.summary);
    assert.ok(briefing.summary.includes('12 total complaints'));
    assert.ok(briefing.summary.includes('Sector G-9'));
    assert.ok(briefing.summary.includes('Road'));
    assert.ok(briefing.summary.includes('4.8'));
    console.log(`\n    [Sample Briefing]: "${briefing.summary}"`);
  });

  console.log('\n====================================================');
  console.log(` Unit Tests Summary: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
