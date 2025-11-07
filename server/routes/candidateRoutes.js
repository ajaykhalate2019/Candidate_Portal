const express = require('express');
const router = express.Router();
const {
  submitCandidateInfo,
  submitVideo,
  getCandidate,
  getResume,
  getVideo
} = require('../controllers/candidateController');
const { uploadResume, uploadVideo } = require('../middleware/upload');

router.post('/submit-info', uploadResume, submitCandidateInfo);

router.post('/submit-video', uploadVideo, submitVideo);

router.get('/resume/:id', getResume);
router.get('/video/:id', getVideo);
router.get('/:id', getCandidate);

module.exports = router;