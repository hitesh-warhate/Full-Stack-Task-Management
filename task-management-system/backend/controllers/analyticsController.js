const db = require('../config/database');

const getAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Task Status Breakdown
    const statusResult = await db.query(
      `SELECT status, COUNT(*) as count FROM tasks WHERE user_id = $1 GROUP BY status`,
      [userId]
    );

    // 2. Task Priority Breakdown
    const priorityResult = await db.query(
      `SELECT priority, COUNT(*) as count FROM tasks WHERE user_id = $1 GROUP BY priority`,
      [userId]
    );

    // 3. Tasks Completed Over Time (Last 7 Days)
    const completionsResult = await db.query(
      `SELECT DATE(updated_at) as date, COUNT(*) as count 
       FROM tasks 
       WHERE user_id = $1 AND status = 'completed' AND updated_at >= CURRENT_DATE - INTERVAL '7 days'
       GROUP BY DATE(updated_at) 
       ORDER BY DATE(updated_at) ASC`,
      [userId]
    );

    // 4. Overdue Tasks
    const overdueResult = await db.query(
      `SELECT COUNT(*) as count 
       FROM tasks 
       WHERE user_id = $1 AND status != 'completed' AND due_date < CURRENT_DATE`,
      [userId]
    );

    res.json({
      statusBreakdown: statusResult.rows,
      priorityBreakdown: priorityResult.rows,
      completionsOverTime: completionsResult.rows,
      overdueTasks: parseInt(overdueResult.rows[0].count) || 0
    });

  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
};

module.exports = {
  getAnalytics
};
