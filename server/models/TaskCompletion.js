// server/models/TaskCompletion.js

const mongoose = require('mongoose');

const TaskCompletionSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  packageId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
  taskId:     { type: String, required: true },
  taskTitle:  { type: String, default: '' },
  taskType: { type: String, enum: ['Rating', 'Video', 'Link'], default: 'Rating' },
  taskDay:    { type: Number, default: 1 },   // ✅ Which day this task belongs to
  stars:      { type: Number, min: 1, max: 5, default: 5 },
  earning:    { type: Number, required: true },
  completedAt:{ type: Date, default: Date.now },
});

module.exports = mongoose.model('TaskCompletion', TaskCompletionSchema);