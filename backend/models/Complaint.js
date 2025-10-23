const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  statusHistory: [
    {
      status: String,
      message: String,
      updatedAt: { type: Date, default: Date.now },
      updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      images: [String]
    }
  ],
  citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  departmentName: { type: String },
  description: { type: String, required: true },
  imageUrl: { type: String },
  location: {
    pincode: { type: String, required: true },
    ward: { type: String, required: true }
  },
  status: { type: String, enum: ['Received', 'Accepted', 'In Progress', 'Delayed', 'Resolved'], default: 'Received' },
  severity: { type: String },
  submittedAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: String,
    createdAt: { type: Date, default: Date.now }
  }],
  delayReason: { type: String },
  progressPhotos: [{ type: String }],
  finalPhoto: { type: String },
  upvotes: { type: Number, default: 0 },
  upvotedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
});

module.exports = mongoose.model('Complaint', complaintSchema);
