const focusModel = require('../models/focusModel');

const logSession = async (req, res) => {
  try {
    const result = await focusModel.logSession(req.body, req.user.id);
    res.status(201).json(result);
  } catch (error) {
    console.error('Error logging focus session:', error);
    res.status(500).json({ message: 'Server error logging focus session' });
  }
};

const getSessions = async (req, res) => {
  try {
    const sessions = await focusModel.getSessionsByUser(req.user.id);
    res.json(sessions);
  } catch (error) {
    console.error('Error fetching focus sessions:', error);
    res.status(500).json({ message: 'Server error fetching focus sessions' });
  }
};

module.exports = {
  logSession,
  getSessions
};
