const taskModel = require('../models/taskModel');

const handleGithubWebhook = async (req, res) => {
  try {
    const event = req.headers['x-github-event'];
    
    // We are only interested in pull_request events
    if (event === 'pull_request') {
      const { action, pull_request } = req.body;
      
      // Check if the PR was merged
      if (action === 'closed' && pull_request.merged) {
        const prUrl = pull_request.html_url;
        
        // Find tasks with this PR URL and complete them
        const completedTasks = await taskModel.completeTaskByPRUrl(prUrl);
        
        console.log(`GitHub Webhook: Merged PR ${prUrl}. Completed ${completedTasks.length} tasks.`);
        return res.status(200).json({ message: 'Tasks updated successfully', updatedCount: completedTasks.length });
      }
    }
    
    // For ping events or other PR actions, just return 200 OK
    res.status(200).json({ message: 'Webhook received' });
  } catch (error) {
    console.error('Error handling GitHub webhook:', error);
    res.status(500).json({ message: 'Internal server error processing webhook' });
  }
};

module.exports = {
  handleGithubWebhook
};
