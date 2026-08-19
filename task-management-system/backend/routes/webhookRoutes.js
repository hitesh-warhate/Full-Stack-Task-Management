const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');

// This endpoint receives payloads directly from GitHub. No standard auth middleware.
// In a production environment, you would use crypto to verify the x-hub-signature header.
router.post('/github', express.json(), webhookController.handleGithubWebhook);

module.exports = router;
