const { Parser } = require('json2csv');

/**
 * Converts array of complaint documents to CSV format
 * @param {Array} complaints
 * @returns {String} CSV string
 */
function convertComplaintsToCSV(complaints) {
  const fields = [
    { label: 'Complaint ID', value: 'id' },
    { label: 'Title', value: 'title' },
    { label: 'Category', value: 'category' },
    { label: 'Area / Sector', value: 'area' },
    { label: 'Status', value: 'status' },
    { label: 'Priority Level', value: 'priority' },
    { label: 'Priority Score', value: 'priorityScore' },
    { label: 'Upvotes', value: 'upvotes' },
    { label: 'Filed By', value: 'filedBy' },
    { label: 'Citizen Email', value: 'citizenEmail' },
    { label: 'Filed On', value: 'createdAt' },
    { label: 'Last Updated', value: 'updatedAt' },
    { label: 'Officer Remark', value: 'officerRemark' },
    { label: 'Citizen Rating (1-5)', value: 'feedbackRating' },
    { label: 'Citizen Feedback', value: 'feedbackComment' },
  ];

  const data = complaints.map((c) => {
    const jsonDoc = typeof c.toJSON === 'function' ? c.toJSON() : c;
    return {
      id: jsonDoc._id ? jsonDoc._id.toString() : jsonDoc.id || '',
      title: jsonDoc.title || '',
      category: jsonDoc.category || '',
      area: jsonDoc.area || '',
      status: jsonDoc.status || '',
      priority: jsonDoc.priority || 'Low',
      priorityScore: jsonDoc.priorityScore !== undefined ? jsonDoc.priorityScore : 0,
      upvotes: jsonDoc.upvotes || 0,
      filedBy: jsonDoc.createdBy ? (jsonDoc.createdBy.name || 'Citizen') : 'Citizen',
      citizenEmail: jsonDoc.createdBy ? (jsonDoc.createdBy.email || '') : '',
      createdAt: jsonDoc.createdAt ? new Date(jsonDoc.createdAt).toISOString() : '',
      updatedAt: jsonDoc.updatedAt ? new Date(jsonDoc.updatedAt).toISOString() : '',
      officerRemark: jsonDoc.officerRemark || 'None',
      feedbackRating: jsonDoc.feedbackRating ? `${jsonDoc.feedbackRating} / 5` : 'N/A',
      feedbackComment: jsonDoc.feedbackComment || '',
    };
  });

  try {
    const json2csvParser = new Parser({ fields });
    return json2csvParser.parse(data);
  } catch (err) {
    // Fallback if Parser fails
    const header = fields.map((f) => `"${f.label}"`).join(',');
    const rows = data.map((d) =>
      fields.map((f) => `"${String(d[f.value] || '').replace(/"/g, '""')}"`).join(',')
    );
    return [header, ...rows].join('\n');
  }
}

module.exports = {
  convertComplaintsToCSV,
};
