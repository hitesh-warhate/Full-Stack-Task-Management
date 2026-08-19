const express = require('express');
const router = express.Router();
const calendarController = require('../controllers/calendarController');

// Open endpoint for calendar clients (Google Calendar, Apple Calendar, etc.)
// They don't send Authorization headers, so we rely on the unique token in the URL.
router.get('/feed/:token', calendarController.getCalendarFeed);

module.exports = router;
