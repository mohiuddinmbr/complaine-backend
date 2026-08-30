/**
 * Priority Scoring Utility for Citizen Complaints
 *
 * Formula:
 * Score = (upvotes * 2) + daysSinceCreated
 *
 * Tiers:
 * - Score < 5   => "Low" (badge color: green)
 * - 5 <= Score <= 15 => "Medium" (badge color: yellow/amber)
 * - 16 <= Score <= 30 => "High" (badge color: orange)
 * - Score > 30  => "Critical" (badge color: red)
 */

function calculatePriority(upvotes = 0, createdAt = new Date()) {
  const createdDate = new Date(createdAt);
  const now = new Date();
  const diffTime = Math.max(0, now.getTime() - createdDate.getTime());
  const daysSinceCreated = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  const voteCount = typeof upvotes === 'number' ? upvotes : 0;
  const score = (voteCount * 2) + daysSinceCreated;

  let level = 'Low';
  if (score > 30) {
    level = 'Critical';
  } else if (score >= 16) {
    level = 'High';
  } else if (score >= 5) {
    level = 'Medium';
  } else {
    level = 'Low';
  }

  return {
    score,
    level,
    daysSinceCreated,
  };
}

module.exports = {
  calculatePriority,
};
