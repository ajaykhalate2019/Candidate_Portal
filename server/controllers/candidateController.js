const Candidate = require('../models/Candidate');
const mongoose = require('mongoose');

// Submit candidate information with resume
const submitCandidateInfo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Resume file is required' });
    }
    const { firstName, lastName, positionAppliedFor, currentPosition, experienceInYears } = req.body;
    if (!firstName || !lastName || !positionAppliedFor || !currentPosition || !experienceInYears) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const experience = parseFloat(experienceInYears);
    if (isNaN(experience) || experience < 0) {
      return res.status(400).json({ error: 'Experience in years must be a valid non-negative number' });
    }

    const candidateData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      positionAppliedFor: positionAppliedFor.trim(),
      currentPosition: currentPosition.trim(),
      experienceInYears: experience,
      resumeFileId: req.file.id,
      resumeFileName: req.file.filename
    };

    res.json({
      message: 'Candidate information and resume uploaded successfully',
      candidateId: null, // Will be set after video upload
      resumeFileId: req.file.id,
      resumeFileName: req.file.filename,
      candidateData:req.body
    });
  } catch (error) {
    console.error('Error submitting candidate info:', error);
    res.status(500).json({ error: 'Failed to submit candidate information' });
  }
};

// Upload video and create final candidate record
const submitVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Video file is required' });
    }

    // Parse candidate data from request body
    let candidateData;
    try {
      candidateData = JSON.parse(req.body.candidateData || '{}');
    } catch (parseError) {
      return res.status(400).json({ error: 'Invalid candidate data format' });
    }

    // Validate required fields
    if (!candidateData.firstName || !candidateData.lastName || 
        !candidateData.positionAppliedFor || !candidateData.currentPosition ||
        !candidateData.experienceInYears || !candidateData.resumeFileId || 
        !candidateData.resumeFileName) {
      return res.status(400).json({ error: 'Missing required candidate information' });
    }
    
    // Create candidate record with both resume and video
    const candidate = new Candidate({
      firstName: candidateData.firstName,
      lastName: candidateData.lastName,
      positionAppliedFor: candidateData.positionAppliedFor,
      currentPosition: candidateData.currentPosition,
      experienceInYears: candidateData.experienceInYears,
      resumeFileId: candidateData.resumeFileId,
      resumeFileName: candidateData.resumeFileName,
      videoFileId: req.file.id,
      videoFileName: req.file.filename
    });

    await candidate.save();

    res.json({
      message: 'Candidate submission completed successfully',
      candidateId: candidate._id,
      candidate
    });
  } catch (error) {
    console.error('Error submitting video:', error);
    res.status(500).json({ error: 'Failed to submit video' });
  }
};

// Get candidate by ID
const getCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    res.json(candidate);
  } catch (error) {
    console.error('Error fetching candidate:', error);
    res.status(500).json({ error: 'Failed to fetch candidate' });
  }
};

// Stream resume file
const getResume = async (req, res) => {
  try {
    const fileId = new mongoose.Types.ObjectId(req.params.id);
    const gfs = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'resumes'
    });

    const files = await gfs.find({ _id: fileId }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.set('Content-Type', 'application/pdf');
    res.set('Content-Disposition', `attachment; filename="${files[0].filename}"`);

    const downloadStream = gfs.openDownloadStream(fileId);
    downloadStream.pipe(res);
  } catch (error) {
    console.error('Error streaming resume:', error);
    res.status(500).json({ error: 'Failed to stream resume' });
  }
};

// Stream video file
const getVideo = async (req, res) => {
  try {
    const fileId = new mongoose.Types.ObjectId(req.params.id);
    const gfs = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'videos'
    });

    const files = await gfs.find({ _id: fileId }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const file = files[0];
    res.set('Content-Type', file.contentType || 'video/webm');
    res.set('Accept-Ranges', 'bytes');

    const downloadStream = gfs.openDownloadStream(fileId);
    downloadStream.pipe(res);
  } catch (error) {
    console.error('Error streaming video:', error);
    res.status(500).json({ error: 'Failed to stream video' });
  }
};

module.exports = {
  submitCandidateInfo,
  submitVideo,
  getCandidate,
  getResume,
  getVideo
};

