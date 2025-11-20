// backend/src/jobs/recalculate-hot-scores.js
const VoteService = require('../services/vote.service');

/**
 * Run this every 1-3 minutes using node-cron or similar
 */
async function recalculateHotScores(prisma) {
  const voteService = new VoteService(prisma);
  
  console.log('[CRON] Starting hot score recalculation...');
  const result = await voteService.recalculateAllHotScores();
  console.log(`[CRON] Updated ${result.articlesUpdated} articles and ${result.commentsUpdated} comments`);
}

module.exports = recalculateHotScores;

// Usage in your main server file:
// const cron = require('node-cron');
// const recalculateHotScores = require('./jobs/recalculate-hot-scores');
//
// // Run every 2 minutes
// cron.schedule('*/2 * * * *', () => {
//   recalculateHotScores(prisma);
// });