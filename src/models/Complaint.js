const mongoose = require('mongoose');
const { calculatePriority } = require('../utils/priorityCalculator');

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Road', 'Garbage', 'Water', 'Electricity', 'Other'],
        message: '{VALUE} is not a valid category',
      },
    },
    area: {
      type: String,
      required: [true, 'Area or locality is required'],
      trim: true,
      maxlength: [100, 'Area name cannot exceed 100 characters'],
    },
    imageUrl: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'resolved'],
      default: 'pending',
    },
    upvotes: {
      type: Number,
      default: 0,
      min: 0,
    },
    upvotedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Complaint must belong to a user'],
    },
    assignedOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    officerRemark: {
      type: String,
      trim: true,
      default: '',
    },
    officerRemarkUpdatedAt: {
      type: Date,
      default: null,
    },
    feedbackPending: {
      type: Boolean,
      default: false,
    },
    feedbackGiven: {
      type: Boolean,
      default: false,
    },
    feedbackRating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
      default: null,
    },
    feedbackComment: {
      type: String,
      trim: true,
      default: '',
    },
    feedbackSubmittedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual fields for dynamic priority calculation
complaintSchema.virtual('priority').get(function () {
  const { level } = calculatePriority(this.upvotes || 0, this.createdAt || new Date());
  return level;
});

complaintSchema.virtual('priorityScore').get(function () {
  const { score } = calculatePriority(this.upvotes || 0, this.createdAt || new Date());
  return score;
});

complaintSchema.virtual('daysSinceCreated').get(function () {
  const { daysSinceCreated } = calculatePriority(this.upvotes || 0, this.createdAt || new Date());
  return daysSinceCreated;
});

// Indexes for fast querying, filtering, and duplicate search
complaintSchema.index({ category: 1, area: 1, status: 1 });
complaintSchema.index({ createdBy: 1, createdAt: -1 });
complaintSchema.index({ upvotes: -1 });
complaintSchema.index({ title: 'text', description: 'text', area: 'text' });

const Complaint = mongoose.model('Complaint', complaintSchema);

module.exports = Complaint;
