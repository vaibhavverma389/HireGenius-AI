const multer = require('multer');
const {
  cloudinaryResumeStorage,
  cloudinaryImageStorage,
} = require('../config/cloudinary');

const fileFilter = (allowedMimes) => (req, file, cb) => {
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}. Allowed types: ${allowedMimes.join(', ')}`), false);
  }
};

const uploadResumeMiddleware = multer({
  storage: cloudinaryResumeStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: fileFilter([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ]),
});

const uploadImageMiddleware = multer({
  storage: cloudinaryImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: fileFilter(['image/jpeg', 'image/png', 'image/webp']),
});

module.exports = {
  uploadResumeMiddleware,
  uploadImageMiddleware,
};
