const { v2: cloudinary } = require('cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('./env');

const isCloudinaryConfigured = () => {
  return (
    config.cloudinary.cloudName &&
    config.cloudinary.apiKey &&
    config.cloudinary.apiSecret &&
    config.cloudinary.cloudName !== 'demo_cloud' &&
    config.cloudinary.apiKey !== 'demo_key'
  );
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
  });
  console.log('[Cloudinary] Initialized with remote cloud storage.');
} else {
  console.log('[Cloudinary] Remote keys not set; using local disk fallback for uploads.');
}

// Local disk storage fallback
const uploadDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const localDiskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${basename}-${uniqueSuffix}${ext}`);
  },
});

// Cloudinary storage for documents/resumes
const cloudinaryResumeStorage = isCloudinaryConfigured()
  ? new CloudinaryStorage({
      cloudinary,
      params: {
        folder: 'ai_job_portal/resumes',
        resource_type: 'raw',
        allowed_formats: ['pdf', 'doc', 'docx'],
      },
    })
  : localDiskStorage;

// Cloudinary storage for images/logos
const cloudinaryImageStorage = isCloudinaryConfigured()
  ? new CloudinaryStorage({
      cloudinary,
      params: {
        folder: 'ai_job_portal/images',
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      },
    })
  : localDiskStorage;

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  localDiskStorage,
  cloudinaryResumeStorage,
  cloudinaryImageStorage,
};
