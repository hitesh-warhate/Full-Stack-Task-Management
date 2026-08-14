const express = require('express');
const router = express.Router();
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { validateTask } = require('../validators/taskValidator');

router.use(protect);

router.route('/')
  .get(getTasks)
  .post(validate(validateTask), createTask);

router.route('/:id')
  .get(getTaskById)
  .put(validate(validateTask), updateTask)
  .delete(deleteTask);

router.route('/:id/status')
  .patch(updateTaskStatus);

module.exports = router;
