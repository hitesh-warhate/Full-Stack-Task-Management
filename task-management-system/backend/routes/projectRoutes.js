const express = require('express');
const router = express.Router();
const {
  createProject,
  getProjects,
  updateProject,
  deleteProject
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All project routes require authentication

router.route('/')
  .post(createProject)
  .get(getProjects);

router.route('/:id')
  .put(updateProject)
  .delete(deleteProject);

module.exports = router;
