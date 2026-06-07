const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let folder = 'darazclick/others';
    let resource_type = 'auto';
    let allowed_formats = [];

    if (file.mimetype.startsWith('image/')) {
      folder = 'darazclick/images';
      resource_type = 'image';
      allowed_formats = ['jpg', 'jpeg', 'png', 'webp'];
    } else if (file.mimetype.startsWith('video/')) {
      folder = 'darazclick/videos';
      resource_type = 'video';
      allowed_formats = ['mp4', 'mov', 'avi'];
    }

    const publicId = `${Date.now()}-${file.originalname.split('.')[0].replace(/[^a-zA-Z0-9]/g, '_')}`;

    return {
      folder: folder,
      resource_type: resource_type,
      allowed_formats: allowed_formats,
      public_id: publicId,
    };
  },
});

module.exports = {
  cloudinary,
  storage,
};
