const aiService = require('../services/aiService');
const db = require('../config/database');

const chat = async (req, res) => {
  try {
    const { message } = req.body;
    
    // For more advanced context, we could fetch user tasks, etc. here
    // and inject them into the system prompt.
    const prompt = `You are an AI assistant for a productivity app called TaskFlow. 
The user asks: "${message}"
Provide a helpful, concise response.`;

    const response = await aiService.generateText(prompt);
    
    res.json({ response });
  } catch (error) {
    console.error('Error in AI chat:', error);
    res.status(500).json({ message: 'Error processing AI request' });
  }
};

const getLoginReminders = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Fetch upcoming tasks
    const tasksRes = await db.query(
      `SELECT title, due_date, priority 
       FROM tasks 
       WHERE user_id = $1 AND status != 'completed' AND due_date >= CURRENT_DATE
       ORDER BY due_date ASC 
       LIMIT 5`,
      [userId]
    );
    
    const tasks = tasksRes.rows;
    let tasksContext = "No upcoming tasks.";
    if (tasks.length > 0) {
      tasksContext = tasks.map(t => `- ${t.title} (Due: ${t.due_date}, Priority: ${t.priority})`).join('\\n');
    }

    const prompt = `You are a motivational AI assistant for TaskFlow.
The user just logged in. Here are their upcoming tasks:
${tasksContext}

Give the user a short, friendly, and motivational welcome message (2-3 sentences max) reminding them of what to focus on today.`;

    const reminder = await aiService.generateText(prompt);
    res.json({ reminder });
  } catch (error) {
    console.error('Error generating AI reminder:', error);
    // Return a default message if AI fails or isn't configured
    res.json({ reminder: "Welcome back to TaskFlow! Ready to crush your goals today?" });
  }
};

module.exports = {
  chat,
  getLoginReminders
};
