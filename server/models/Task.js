const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ["Rating", "Video"], required: true },
    productImage: { type: String, default: "" },  // Cloudinary URL
    videoFile: { type: String, default: "" },     // Cloudinary URL
    earning: { type: Number, required: true, min: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
