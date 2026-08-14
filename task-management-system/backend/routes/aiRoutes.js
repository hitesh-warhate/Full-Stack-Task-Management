const express = require('express');
const router = express.Router();
const { chat, getLoginReminders } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/chat', chat);
router.get('/reminder', getLoginReminders);

module.exports = router;
