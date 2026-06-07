const multer = require('multer');
const { storage } = require('../config/cloudinary');

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  },
  fileFilter: (req, file, cb) => {
    const isImage = file.mimetype.startsWith('image/');
    const isVideo = file.mimetype.startsWith('video/');

    // Fixed image fields
    if (file.fieldname === 'productImage' || file.fieldname === 'image') {
      if (!isImage) return cb(new Error('Only image files allowed!'), false);
      return cb(null, true);
    }

    // Fixed video fields
    if (file.fieldname === 'videoFile' || file.fieldname === 'video') {
      if (!isVideo) return cb(new Error('Only video files allowed!'), false);
      return cb(null, true);
    }

    // Dynamic task image fields: taskImage_0, taskImage_1, ...
    if (file.fieldname.startsWith('taskImage_')) {
      if (!isImage) return cb(new Error('Only image files allowed for task images!'), false);
      return cb(null, true);
    }

    // Dynamic task video fields: taskVideo_0, taskVideo_1, ...
    if (file.fieldname.startsWith('taskVideo_')) {
      if (!isVideo) return cb(new Error('Only video files allowed for task videos!'), false);
      return cb(null, true);
    }

    // Fallback — accept if image or video
    if (isImage || isVideo) return cb(null, true);

    cb(new Error('Invalid file format!'), false);
  },
});

module.exports = upload;