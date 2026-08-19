const goalModel = require('../models/goalModel');
const userModel = require('../models/userModel');
const { sendDiscordNotification } = require('../utils/discordNotifier');

const createGoal = async (req, res) => {
  try {
    const goal = await goalModel.createGoal(req.body, req.user.id);
    res.status(201).json(goal);
  } catch (error) {
    console.error('Error creating goal:', error);
    res.status(500).json({ message: 'Server error creating goal' });
  }
};

const getGoals = async (req, res) => {
  try {
    const goals = await goalModel.getGoalsByUser(req.user.id);
    res.json(goals);
  } catch (error) {
    console.error('Error fetching goals:', error);
    res.status(500).json({ message: 'Server error fetching goals' });
  }
};

const updateGoal = async (req, res) => {
  try {
    const goal = await goalModel.updateGoal(req.params.id, req.user.id, req.body);
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }
    
    // Check if goal is newly completed (progress = 100)
    // In a real app we'd compare old state vs new state, but for simplicity:
    if (req.body.progress === 100 || req.body.progress === '100') {
      const user = await userModel.getUserById(req.user.id);
      if (user && user.discord_webhook_url) {
        await sendDiscordNotification(user.discord_webhook_url, {
          content: `🎉 **Milestone Reached!** 🎉\n${user.name} just completed the goal: **${goal.title}**! Great job!`
        });
      }
    }
    
    res.json(goal);
  } catch (error) {
    console.error('Error updating goal:', error);
    res.status(500).json({ message: 'Server error updating goal' });
  }
};

const deleteGoal = async (req, res) => {
  try {
    const goal = await goalModel.deleteGoal(req.params.id, req.user.id);
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }
    res.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    console.error('Error deleting goal:', error);
    res.status(500).json({ message: 'Server error deleting goal' });
  }
};

module.exports = {
  createGoal,
  getGoals,
  updateGoal,
  deleteGoal
};
