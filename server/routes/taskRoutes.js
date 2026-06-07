const express = require('express');
const { getMyTasks, completeTask } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/my-tasks', getMyTasks);
router.post('/:taskId/complete', completeTask);

module.exports = router;
