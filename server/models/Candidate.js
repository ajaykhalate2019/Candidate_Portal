const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  positionAppliedFor: {
    type: String,
    required: true,
    trim: true
  },
  currentPosition: {
    type: String,
    required: true,
    trim: true
  },
  experienceInYears: {
    type: Number,
    required: true,
    min: 0
  },
  resumeFileId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  resumeFileName: {
    type: String,
    required: true
  },
  videoFileId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  videoFileName: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Candidate', candidateSchema);

