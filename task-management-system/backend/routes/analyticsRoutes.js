const express = require('express');
const router = express.Router();
const { getAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All analytics routes require authentication

router.route('/')
  .get(getAnalytics);

module.exports = router;
