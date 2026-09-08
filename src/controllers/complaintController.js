const Complaint = require('../models/Complaint');
const { calculatePriority } = require('../utils/priorityCalculator');
const { convertComplaintsToCSV } = require('../utils/csvExporter');
const { uploadToCloudinary, uploadImage } = require('../utils/cloudinaryUploader');

/**
 * Helper to build Mongoose query filters from request query params
 */
const buildFilterQuery = (query) => {
  const filter = {};

  // Category filter (supports comma-separated list)
  if (query.category && query.category !== 'all') {
    const categories = query.category.split(',').map((c) => c.trim());
    filter.category = { $in: categories.map((c) => new RegExp(`^${c}$`, 'i')) };
  }

  // Status filter (supports comma-separated list e.g. "pending,in-progress")
  if (query.status && query.status !== 'all') {
    const statuses = query.status.split(',').map((s) => s.trim().toLowerCase());
    filter.status = { $in: statuses };
  }

  // Area filter (case-insensitive partial or exact match)
  if (query.area && query.area !== 'all') {
    filter.area = { $regex: new RegExp(query.area.trim(), 'i') };
  }

  // Keyword Search across title, description, and area
  if (query.search && query.search.trim() !== '') {
    const searchRegex = new RegExp(query.search.trim(), 'i');
    filter.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { area: searchRegex },
    ];
  }

  return filter;
};

/**
 * @desc    Create a new complaint
 * @route   POST /api/complaints
 * @access  Private (Citizens & Officers)
 */
const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, area } = req.body;

    if (!title || !description || !category || !area) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, category, and area.',
      });
    }

    // Handle image upload — Cloudinary with local storage fallback
    let imageUrl = req.body.imageUrl || null;
    if (req.file) {
      try {
        imageUrl = await uploadImage(req.file, 'complaints');
      } catch (uploadErr) {
        console.error('Image upload failed:', uploadErr);
        return res.status(500).json({
          success: false,
          message: `Failed to process image: ${uploadErr.message || uploadErr}`,
        });
      }
    }

    const complaint = await Complaint.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      area: area.trim(),
      imageUrl,
      createdBy: req.user._id,
      status: 'pending',
      upvotes: 0,
      upvotedBy: [],
    });

    await complaint.populate('createdBy', 'name email role');

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all complaints (with search, filter, sorting, priority calculation)
 * @route   GET /api/complaints
 * @access  Public
 */
const getComplaints = async (req, res, next) => {
  try {
    const filter = buildFilterQuery(req.query);

    // Sorting options
    let sortOption = { createdAt: -1 }; // default newest
    if (req.query.sort === 'oldest') {
      sortOption = { createdAt: 1 };
    } else if (req.query.sort === 'upvotes') {
      sortOption = { upvotes: -1, createdAt: -1 };
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 100;
    const skip = (page - 1) * limit;

    let complaints = await Complaint.find(filter)
      .populate('createdBy', 'name email role')
      .populate('assignedOfficer', 'name department')
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    const totalCount = await Complaint.countDocuments(filter);

    // Apply priority filtering if requested
    if (req.query.priority && req.query.priority !== 'all') {
      const priorityFilter = req.query.priority.toLowerCase();
      complaints = complaints.filter(
        (c) => c.priority && c.priority.toLowerCase() === priorityFilter
      );
    }

    // Sort by priorityScore if requested
    if (req.query.sort === 'priority') {
      complaints.sort((a, b) => b.priorityScore - a.priorityScore);
    }

    // Format response
    const formatted = complaints.map((c) => {
      const doc = c.toJSON();
      if (req.user) {
        doc.hasUpvoted = (c.upvotedBy || []).some(
          (uid) => uid.toString() === req.user._id.toString()
        );
      } else {
        doc.hasUpvoted = false;
      }
      return doc;
    });

    res.status(200).json({
      success: true,
      count: formatted.length,
      totalCount,
      page,
      totalPages: Math.ceil(totalCount / limit) || 1,
      data: formatted,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get complaints filed by currently logged-in citizen
 * @route   GET /api/complaints/mine
 * @access  Private (Citizen)
 */
const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ createdBy: req.user._id })
      .populate('assignedOfficer', 'name department')
      .sort({ createdAt: -1 });

    const formatted = complaints.map((c) => {
      const doc = c.toJSON();
      doc.hasUpvoted = (c.upvotedBy || []).some(
        (uid) => uid.toString() === req.user._id.toString()
      );
      return doc;
    });

    res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single complaint details
 * @route   GET /api/complaints/:id
 * @access  Public
 */
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('assignedOfficer', 'name department');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found with the specified ID.',
      });
    }

    const doc = complaint.toJSON();
    if (req.user) {
      doc.hasUpvoted = (complaint.upvotedBy || []).some(
        (uid) => uid.toString() === req.user._id.toString()
      );
    } else {
      doc.hasUpvoted = false;
    }

    res.status(200).json({
      success: true,
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upvote / Toggle Upvote on a complaint
 * @route   PATCH /api/complaints/:id/upvote
 * @access  Private (Logged-in User)
 */
const upvoteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    const userId = (req.user._id || req.user.id || req.user).toString();
    const hasAlreadyUpvoted = (complaint.upvotedBy || []).some(
      (id) => (id._id || id.id || id || '').toString() === userId
    );

    let message;
    if (hasAlreadyUpvoted) {
      // Remove upvote
      complaint.upvotedBy = complaint.upvotedBy.filter(
        (id) => (id._id || id.id || id || '').toString() !== userId
      );
      complaint.upvotes = Math.max(0, complaint.upvotes - 1);
      message = 'Upvote removed.';
    } else {
      // Add upvote
      complaint.upvotedBy.push(req.user._id || req.user.id);
      complaint.upvotes = (complaint.upvotes || 0) + 1;
      message = 'Complaint upvoted successfully.';
    }

    await complaint.save();

    const doc = typeof complaint.toJSON === 'function' ? complaint.toJSON() : { ...complaint };
    doc.hasUpvoted = !hasAlreadyUpvoted;

    res.status(200).json({
      success: true,
      message,
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update complaint status & officer remark
 * @route   PATCH /api/complaints/:id/status
 * @access  Private (Officer / Admin)
 */
const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, officerRemark } = req.body;

    if (!status && officerRemark === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a status or officer remark to update.',
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (status) {
      const validStatuses = ['pending', 'in-progress', 'resolved'];
      if (!validStatuses.includes(status.toLowerCase())) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
        });
      }

      const prevStatus = complaint.status;
      complaint.status = status.toLowerCase();

      // Trigger feedback loop when resolving complaint
      if (complaint.status === 'resolved' && prevStatus !== 'resolved') {
        if (!complaint.feedbackGiven) {
          complaint.feedbackPending = true;
        }
      }
    }

    if (officerRemark !== undefined) {
      complaint.officerRemark = officerRemark.trim();
      complaint.officerRemarkUpdatedAt = new Date();
    }

    // Set assigned officer if not already set
    if (!complaint.assignedOfficer) {
      complaint.assignedOfficer = req.user._id;
    }

    await complaint.save();
    await complaint.populate('createdBy', 'name email role');
    await complaint.populate('assignedOfficer', 'name department');

    res.status(200).json({
      success: true,
      message: 'Complaint status and remarks updated successfully.',
      data: complaint.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit citizen feedback after resolution
 * @route   PATCH /api/complaints/:id/feedback
 * @access  Private (Complaint Owner)
 */
const submitFeedback = async (req, res, next) => {
  try {
    const { rating, feedbackComment } = req.body;

    const ratingNum = Number(rating);
    if (!ratingNum || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a satisfaction rating between 1 and 5 stars.',
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    // Check ownership
    const complaintCreatorId = (complaint.createdBy._id || complaint.createdBy).toString();
    if (complaintCreatorId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only submit feedback for complaints you created.',
      });
    }

    // Check if complaint is resolved
    if (complaint.status !== 'resolved') {
      return res.status(400).json({
        success: false,
        message: 'Feedback can only be submitted once the complaint is marked Resolved.',
      });
    }

    complaint.feedbackRating = ratingNum;
    complaint.feedbackComment = feedbackComment ? feedbackComment.trim() : '';
    complaint.feedbackGiven = true;
    complaint.feedbackPending = false;
    complaint.feedbackSubmittedAt = new Date();

    await complaint.save();

    res.status(200).json({
      success: true,
      message: 'Thank you for your feedback! Your rating has been recorded.',
      data: complaint.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export filtered complaints as CSV
 * @route   GET /api/complaints/export
 * @access  Private (Officer / Admin)
 */
const exportComplaints = async (req, res, next) => {
  try {
    const filter = buildFilterQuery(req.query);

    let complaints = await Complaint.find(filter)
      .populate('createdBy', 'name email')
      .populate('assignedOfficer', 'name department')
      .sort({ createdAt: -1 });

    // Optional priority filtering
    if (req.query.priority && req.query.priority !== 'all') {
      const priorityFilter = req.query.priority.toLowerCase();
      complaints = complaints.filter(
        (c) => c.priority && c.priority.toLowerCase() === priorityFilter
      );
    }

    const csvData = convertComplaintsToCSV(complaints);
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `complaints_export_${dateStr}.csv`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(csvData);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get aggregate stats for dashboard & AI briefing
 * @route   GET /api/complaints/stats
 * @access  Private (Officer / Admin) or Public Stats
 */
const getComplaintStats = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({});

    const total = complaints.length;
    const pending = complaints.filter((c) => c.status === 'pending').length;
    const inProgress = complaints.filter((c) => c.status === 'in-progress').length;
    const resolved = complaints.filter((c) => c.status === 'resolved').length;

    // Overdue: pending complaints older than 3 days
    const now = Date.now();
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
    const overdue = complaints.filter(
      (c) => c.status === 'pending' && now - new Date(c.createdAt).getTime() > threeDaysMs
    ).length;

    // Complaints filed today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const newToday = complaints.filter(
      (c) => new Date(c.createdAt).getTime() >= startOfToday.getTime()
    ).length;

    // Priority counts
    const critical = complaints.filter((c) => c.priority === 'Critical').length;
    const high = complaints.filter((c) => c.priority === 'High').length;
    const medium = complaints.filter((c) => c.priority === 'Medium').length;
    const low = complaints.filter((c) => c.priority === 'Low').length;

    // Category breakdown
    const categoryCounts = {};
    complaints.forEach((c) => {
      categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
    });

    // Area breakdown & hotspots (areas with highest complaints / upvotes)
    const areaMap = {};
    complaints.forEach((c) => {
      if (!areaMap[c.area]) {
        areaMap[c.area] = { complaints: 0, upvotes: 0 };
      }
      areaMap[c.area].complaints += 1;
      areaMap[c.area].upvotes += c.upvotes || 0;
    });

    const topAreas = Object.entries(areaMap)
      .map(([area, data]) => ({ area, ...data }))
      .sort((a, b) => b.complaints + b.upvotes - (a.complaints + a.upvotes))
      .slice(0, 5);

    // Citizen Satisfaction Score
    const ratedComplaints = complaints.filter((c) => c.feedbackGiven && c.feedbackRating);
    const averageRating = ratedComplaints.length
      ? (
          ratedComplaints.reduce((acc, curr) => acc + curr.feedbackRating, 0) /
          ratedComplaints.length
        ).toFixed(1)
      : '0.0';

    const negativeFeedbackComplaints = complaints.filter(
      (c) => c.feedbackGiven && c.feedbackRating && c.feedbackRating <= 2
    );

    res.status(200).json({
      success: true,
      stats: {
        total,
        pending,
        inProgress,
        resolved,
        overdue,
        newToday,
        critical,
        high,
        medium,
        low,
        categoryCounts,
        topAreas,
        satisfaction: {
          averageRating: parseFloat(averageRating),
          totalRatings: ratedComplaints.length,
          negativeCount: negativeFeedbackComplaints.length,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getMyComplaints,
  getComplaintById,
  upvoteComplaint,
  updateComplaintStatus,
  submitFeedback,
  exportComplaints,
  getComplaintStats,
};
