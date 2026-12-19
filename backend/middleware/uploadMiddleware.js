const multer = require('multer');

const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    const err = new Error('Only image files are allowed.');
    err.statusCode = 400;
    cb(err, false);
  }
};

// Store uploaded images in memory so controllers can persist them directly in MongoDB as Base64 data URIs
const memoryUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB limit (safe for MongoDB document size)
});

const bufferToDataUri = (file) => {
  if (!file || !file.buffer) return null;
  return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
};

module.exports = {
  uploadIssuePhoto: memoryUpload,
  uploadResolutionPhoto: memoryUpload,
  bufferToDataUri,
};
