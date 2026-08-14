const express = require('express');
const router = express.Router();
const { logSession, getSessions } = require('../controllers/focusController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .post(logSession)
  .get(getSessions);

module.exports = router;
