const multer = require('multer');
const { GridFsStorage } = require('multer-gridfs-storage');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

let resumeStorage, videoStorage;
let uploadResume, uploadVideo;

// Initialize storage engines when MongoDB connection is ready
const initializeStorage = () => {
  if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
    try {
      // Create GridFS storage engine for resume (PDF)
      resumeStorage = new GridFsStorage({
        db: mongoose.connection.db,
        file: (req, file) => {
          const fileInfo = {
            filename: `resume_${Date.now()}_${file.originalname}`,
            bucketName: 'resumes'
          };
          return fileInfo;
        }
      });

      // Create GridFS storage engine for video
      videoStorage = new GridFsStorage({
        db: mongoose.connection.db,
        file: (req, file) => {
          const fileInfo = {
            filename: `video_${Date.now()}_${file.originalname}`,
            bucketName: 'videos'
          };
          return fileInfo;
        }
      });

      // Multer middleware for resume upload (PDF, max 5MB)
      uploadResume = multer({
        storage: resumeStorage,
        limits: {
          fileSize: 5 * 1024 * 1024 // 5MB
        },
        fileFilter: (req, file, cb) => {
          if (file.mimetype === 'application/pdf') {
            cb(null, true);
          } else {
            cb(new Error('Only PDF files are allowed for resume'), false);
          }
        }
      });

      uploadVideo = multer({
        storage: videoStorage,
        limits: {
          fileSize: 50 * 1024 * 1024 // 50MB limit for video files
        },
        fileFilter: (req, file, cb) => {
          if (file.mimetype.startsWith('video/') || file.mimetype === 'video/webm' || file.mimetype === 'video/mp4') {
            cb(null, true);
          } else {
            cb(new Error('Only video files are allowed'), false);
          }
        }
      });

      console.log('GridFS storage initialized successfully');
    } catch (error) {
      console.error('Error initializing GridFS storage:', error);
    }
  }
};

// Initialize immediately if connection is already open
if (mongoose.connection.readyState === 1) {
  // Small delay to ensure db is fully ready
  setTimeout(() => {
    initializeStorage();
  }, 100);
} else {
  // Wait for connection
  mongoose.connection.once('open', () => {
    setTimeout(() => {
      initializeStorage();
    }, 100);
  });
}

// Export middleware functions with error handling
module.exports = {
  uploadResume: (req, res, next) => {
    if (!uploadResume) {
      return res.status(500).json({ error: 'Storage not initialized. Please wait a moment and try again.' });
    }
    uploadResume.single('resume')(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'Resume file size exceeds 5MB limit' });
          }
          return res.status(400).json({ error: err.message });
        }
        // Handle fileFilter errors
        return res.status(400).json({ error: err.message });
      }
      next();
    });
  },
  uploadVideo: (req, res, next) => {
    if (!uploadVideo) {
      return res.status(500).json({ error: 'Storage not initialized. Please wait a moment and try again.' });
    }
    uploadVideo.single('video')(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'Video file size exceeds 50MB limit' });
          }
          return res.status(400).json({ error: err.message });
        }
        // Handle fileFilter errors
        return res.status(400).json({ error: err.message });
      }
      next();
    });
  }
};
