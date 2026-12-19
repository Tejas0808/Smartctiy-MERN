const fs = require('fs');
const path = require('path');
const multer = require('multer');

const createUploader = (subdir = '') => {
  const uploadDir = path.join(__dirname, '..', 'uploads', subdir);
  fs.mkdirSync(uploadDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, safeName);
    },
  });

  const fileFilter = (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      const err = new Error('Only image files are allowed.');
      err.statusCode = 400;
      cb(err, false);
    }
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 },
  });
};

module.exports = {
  uploadIssuePhoto: createUploader('issues'),
  uploadResolutionPhoto: createUploader('resolutions'),
};
