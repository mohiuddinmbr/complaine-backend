require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const connectDB = require('../config/db');

const seedDatabase = async () => {
  try {
    console.log('[Seeder] Connecting to database...');
    await connectDB();

    console.log('[Seeder] Clearing old demo collections...');
    await User.deleteMany({});
    await Complaint.deleteMany({});

    console.log('[Seeder] Creating demo users...');
    // Create Officers and Citizens
    const officer1 = await User.create({
      name: 'Officer Sarah Jenkins',
      email: 'officer@civic.gov',
      password: 'password123',
      role: 'officer',
      department: 'Municipal Infrastructure & Road Works',
    });

    const officer2 = await User.create({
      name: 'Chief Admin Tariq Khan',
      email: 'admin@civic.gov',
      password: 'password123',
      role: 'officer',
      department: 'City Operations & Sanitation',
    });

    const citizen1 = await User.create({
      name: 'Alex Rivera',
      email: 'citizen@example.com',
      password: 'password123',
      role: 'citizen',
    });

    const citizen2 = await User.create({
      name: 'Maria Santos',
      email: 'maria@example.com',
      password: 'password123',
      role: 'citizen',
    });

    const citizen3 = await User.create({
      name: 'David Chen',
      email: 'david@example.com',
      password: 'password123',
      role: 'citizen',
    });

    console.log('[Seeder] Creating realistic civic complaints with various priority tiers & lifecycle stages...');

    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    const complaintsData = [
      {
        title: 'Deep hazardous potholes on Main Boulevard',
        description: 'Large potholes extending across two lanes right in front of the community school. Several vehicles have suffered tire damage and it poses danger to bikers.',
        category: 'Road',
        area: 'Sector G-9',
        status: 'pending',
        upvotes: 16,
        upvotedBy: [citizen1._id, citizen2._id, citizen3._id],
        createdBy: citizen1._id,
        createdAt: new Date(now - (2 * oneDay)), // 2 days ago -> Score = 16*2 + 2 = 34 (Critical)
      },
      {
        title: 'Overflowing community garbage dump causing health hazard',
        description: 'Sanitation truck has not visited the collection bin for over a week. Trash is spilling onto the pedestrian walkway with severe odor and stray animal infestation.',
        category: 'Garbage',
        area: 'Block D Commercial',
        status: 'in-progress',
        upvotes: 18,
        upvotedBy: [citizen1._id, citizen2._id],
        createdBy: citizen2._id,
        assignedOfficer: officer2._id,
        officerRemark: 'Sanitation crew dispatched with heavy dump truck. Scheduled for complete clearance by 4 PM.',
        officerRemarkUpdatedAt: new Date(now - (4 * 60 * 60 * 1000)),
        createdAt: new Date(now - (4 * oneDay)), // Score = 18*2 + 4 = 40 (Critical)
      },
      {
        title: 'Main water distribution pipe burst causing street flooding',
        description: 'High-pressure clean water is gushing out of an underground supply valve. Low water pressure reported in adjacent residential blocks.',
        category: 'Water',
        area: 'Oakridge Colony',
        status: 'pending',
        upvotes: 9,
        upvotedBy: [citizen3._id],
        createdBy: citizen3._id,
        createdAt: new Date(now - (1 * oneDay)), // Score = 9*2 + 1 = 19 (High)
      },
      {
        title: 'Streetlights malfunctioning for entire residential stretch',
        description: 'All four sodium streetlights between House 14 and 42 are out since Monday. Area is completely dark and unsafe for evening pedestrians.',
        category: 'Electricity',
        area: 'Pine Valley Avenue',
        status: 'pending',
        upvotes: 3,
        upvotedBy: [citizen2._id],
        createdBy: citizen2._id,
        createdAt: new Date(now - (5 * oneDay)), // Overdue pending (>3 days) -> Score = 3*2 + 5 = 11 (Medium)
      },
      {
        title: 'Dangerous exposed electrical wire from distribution box',
        description: 'Feeder pillar door is broken and exposed 440V cables are hanging near children playground.',
        category: 'Electricity',
        area: 'West End Blvd',
        status: 'in-progress',
        upvotes: 12,
        upvotedBy: [citizen1._id, citizen3._id],
        createdBy: citizen1._id,
        assignedOfficer: officer1._id,
        officerRemark: 'Emergency response team has isolated the line. Technicians are replacing the casing.',
        officerRemarkUpdatedAt: new Date(now - (2 * 60 * 60 * 1000)),
        createdAt: new Date(now - (1 * oneDay)), // Score = 12*2 + 1 = 25 (High)
      },
      {
        title: 'Clogged drainage canal causing stagnant water buildup',
        description: 'Monsoon drain is blocked by construction debris causing rainwater stagnation and mosquito breeding.',
        category: 'Other',
        area: 'Sector G-9',
        status: 'resolved',
        upvotes: 5,
        upvotedBy: [citizen1._id],
        createdBy: citizen1._id,
        assignedOfficer: officer1._id,
        officerRemark: 'Excavator team removed all silt and debris. Drainage is flowing normally.',
        officerRemarkUpdatedAt: new Date(now - (1 * oneDay)),
        feedbackPending: false,
        feedbackGiven: true,
        feedbackRating: 5,
        feedbackComment: 'Prompt and thorough response by the team! Water cleared within 6 hours.',
        feedbackSubmittedAt: new Date(now - (12 * 60 * 60 * 1000)),
        createdAt: new Date(now - (6 * oneDay)),
      },
      {
        title: 'Broken pedestrian sidewalk tiles near bus stop',
        description: 'Cracked paving stones creating tripping hazard for elderly citizens getting off the transit bus.',
        category: 'Road',
        area: 'Pine Valley Avenue',
        status: 'resolved',
        upvotes: 2,
        upvotedBy: [citizen2._id],
        createdBy: citizen2._id,
        assignedOfficer: officer2._id,
        officerRemark: 'Re-paved with interlocking brick tiles and safety curb.',
        officerRemarkUpdatedAt: new Date(now - (2 * 60 * 60 * 1000)),
        feedbackPending: true, // Citizen prompt ready!
        feedbackGiven: false,
        createdAt: new Date(now - (3 * oneDay)),
      },
      {
        title: 'Illegal industrial dumping along river canal bank',
        description: 'Unidentified commercial trucks dumping chemical waste sacks near the canal green belt.',
        category: 'Garbage',
        area: 'Industrial Zone East',
        status: 'pending',
        upvotes: 21,
        upvotedBy: [citizen1._id, citizen2._id, citizen3._id],
        createdBy: citizen3._id,
        createdAt: new Date(now - (12 * 60 * 60 * 1000)), // Score = 21*2 + 0 = 42 (Critical)
      },
    ];

    for (const item of complaintsData) {
      await Complaint.create(item);
    }

    console.log('====================================================');
    console.log(' Demo Data Successfully Seeded!                    ');
    console.log('====================================================');
    console.log(' Demo Accounts Created:');
    console.log(' - Officer 1: officer@civic.gov / password123');
    console.log(' - Officer 2 (Admin): admin@civic.gov / password123');
    console.log(' - Citizen 1: citizen@example.com / password123');
    console.log(' - Citizen 2: maria@example.com / password123');
    console.log(' - Citizen 3: david@example.com / password123');
    console.log(` Seeded ${complaintsData.length} diverse complaints with priorities & feedback.`);
    console.log('====================================================');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('[Seeder Error]:', error);
    process.exit(1);
  }
};

seedDatabase();
