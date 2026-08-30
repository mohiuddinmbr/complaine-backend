const Complaint = require('../models/Complaint');
const { generateOfficerBriefing } = require('../config/ai');

/**
 * @desc    Generate AI Daily Briefing for Officers
 * @route   POST /api/ai/officer-summary
 * @access  Private (Officer / Admin)
 */
const getOfficerDailyBriefing = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({});

    const total = complaints.length;
    const pending = complaints.filter((c) => c.status === 'pending').length;
    const inProgress = complaints.filter((c) => c.status === 'in-progress').length;
    const resolved = complaints.filter((c) => c.status === 'resolved').length;

    // Overdue (> 3 days pending)
    const now = Date.now();
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
    const overdue = complaints.filter(
      (c) => c.status === 'pending' && now - new Date(c.createdAt).getTime() > threeDaysMs
    ).length;

    // Filed today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const newToday = complaints.filter(
      (c) => new Date(c.createdAt).getTime() >= startOfToday.getTime()
    ).length;

    const critical = complaints.filter((c) => c.priority === 'Critical').length;
    const high = complaints.filter((c) => c.priority === 'High').length;

    // Category distribution
    const categoryCounts = {};
    complaints.forEach((c) => {
      categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
    });

    // Hotspot areas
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

    // Satisfaction score
    const ratedComplaints = complaints.filter((c) => c.feedbackGiven && c.feedbackRating);
    const averageRating = ratedComplaints.length
      ? (
          ratedComplaints.reduce((acc, curr) => acc + curr.feedbackRating, 0) /
          ratedComplaints.length
        ).toFixed(1)
      : '0.0';

    const stats = {
      total,
      pending,
      inProgress,
      resolved,
      overdue,
      newToday,
      critical,
      high,
      categoryCounts,
      topAreas,
      satisfaction: {
        averageRating: parseFloat(averageRating),
        totalRatings: ratedComplaints.length,
      },
    };

    const result = await generateOfficerBriefing(stats);

    res.status(200).json({
      success: true,
      summary: result.summary,
      provider: result.provider,
      generatedAt: new Date().toISOString(),
      stats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOfficerDailyBriefing,
};
