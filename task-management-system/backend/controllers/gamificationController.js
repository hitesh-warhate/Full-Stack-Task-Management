const gamificationModel = require('../models/gamificationModel');

const getStats = async (req, res) => {
  try {
    const stats = await gamificationModel.getUserStats(req.user.id);
    const earned = await gamificationModel.getUserAchievements(req.user.id);
    const all = await gamificationModel.getAllAchievements();
    
    // Check for any new unlocks just in case
    const newlyEarned = await gamificationModel.checkAchievements(req.user.id);
    if (newlyEarned.length > 0) {
      // Refresh stats if leveled up or gained xp
      const updatedStats = await gamificationModel.getUserStats(req.user.id);
      const updatedEarned = await gamificationModel.getUserAchievements(req.user.id);
      return res.json({
        stats: updatedStats,
        earned: updatedEarned,
        all,
        newlyEarned
      });
    }

    res.json({
      stats,
      earned,
      all,
      newlyEarned: []
    });
  } catch (error) {
    console.error('Error fetching gamification stats:', error);
    res.status(500).json({ message: 'Server error fetching gamification stats' });
  }
};

module.exports = {
  getStats
};
