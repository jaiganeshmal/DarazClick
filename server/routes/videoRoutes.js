const express = require('express');
const { getMyVideos, completeVideoTask } = require('../controllers/videoController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/my-videos', getMyVideos);
router.post('/:videoId/complete', completeVideoTask);

module.exports = router;
