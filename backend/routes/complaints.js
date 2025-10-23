
const express = require('express');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');
const requireRole = require('../middleware/requireRole');
const router = express.Router();

// Delete a complaint (only by owner)
router.delete('/:id', auth, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
    // Only the owner can delete
    if (String(complaint.citizen) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You are not authorized to delete this complaint.' });
    }
    await complaint.deleteOne();
    res.json({ message: 'Complaint deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});



// Upvote a complaint
router.post('/:id/upvote', auth, async (req, res) => {
  try {
    console.log('POST /api/complaints/:id/upvote - user:', req.user);
    console.log('POST /api/complaints/:id/upvote - params:', req.params);
    console.log('POST /api/complaints/:id/upvote - body:', req.body);
    const userId = req.user.id;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
    // compare as strings to handle ObjectId vs string
    if (complaint.upvotedBy && complaint.upvotedBy.map(id => String(id)).includes(String(userId))) {
      return res.status(400).json({ message: 'You have already upvoted this complaint.' });
    }
    complaint.upvotes = (complaint.upvotes || 0) + 1;
    complaint.upvotedBy = complaint.upvotedBy || [];
    complaint.upvotedBy.push(userId);
    await complaint.save();
    // Real-time upvote notification to ward/pincode room and to complaint owner
    const { sendNotification } = require('../socket');
    try {
      if (complaint.location && complaint.location.pincode && complaint.location.ward) {
        sendNotification(`${complaint.location.pincode}-${complaint.location.ward}`, {
          type: 'complaint-upvote',
          complaintId: complaint._id,
          upvotes: complaint.upvotes,
          upvotedBy: complaint.upvotedBy
        });
      }
      if (complaint.citizen) {
        sendNotification(`${complaint.citizen}`, {
          type: 'complaint-upvote-personal',
          complaintId: complaint._id,
          upvotes: complaint.upvotes,
          upvotedBy: complaint.upvotedBy
        });
      }
    } catch (e) {
      console.error('Error sending upvote notifications', e);
    }

    res.json({ upvotes: complaint.upvotes, upvotedBy: complaint.upvotedBy });
  } catch (err) {
    console.error('Error in POST /api/complaints/:id/upvote', err);
    res.status(500).json({ message: err.message || 'Server error.' });
  }
});

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Raise a complaint (citizen)
router.post('/', auth,
  upload.single('image'),
  (req, res, next) => {
    // Log what is received from the frontend
    console.log('DEBUG POST /api/complaints req.body:', req.body);
    console.log('DEBUG POST /api/complaints req.file:', req.file);
    next();
  },
  body('description').isLength({ min: 5 }),
  body('pincode').isLength({ min: 3 }),
  body('ward').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      console.log('POST /api/complaints - user:', req.user);
      const { description, pincode, ward, severity, department } = req.body;
      if (!description || !pincode || !ward) {
        return res.status(400).json({ message: 'Missing required fields: description, pincode, ward.' });
      }
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      const complaintData = {
        citizen: req.user.id,
        description,
        imageUrl,
        location: { pincode, ward },
        severity,
      };
      // If department looks like an ObjectId (24 hex chars), store as reference, otherwise store as departmentName
      if (department) {
        const isObjectId = /^[a-fA-F0-9]{24}$/.test(department);
        if (isObjectId) complaintData.department = department;
        else complaintData.departmentName = department;
      }
      const complaint = new Complaint(complaintData);
      await complaint.save();

      // Populate complaint for response and notifications
      const populated = await Complaint.findById(complaint._id).populate('citizen', 'name email');

      // Real-time notification to department area (room: pincode-ward) and to the complaint owner
      const { sendNotification } = require('../socket');
      try {
        sendNotification(`${pincode}-${ward}`, {
          type: 'new-complaint',
          message: 'New complaint submitted',
          complaintId: complaint._id,
          complaint: populated
        });
      } catch (e) {
        console.error('Failed to send area notification for new complaint', e);
      }
      try {
        if (complaint.citizen) {
          sendNotification(`${complaint.citizen}`, {
            type: 'new-complaint-personal',
            message: 'Your complaint has been submitted',
            complaint: populated
          });
        }
      } catch (e) {
        console.error('Failed to send personal notification for new complaint', e);
      }

      res.status(201).json({ message: 'Complaint submitted successfully.', complaint: populated });
    } catch (err) {
      console.error('Error in POST /api/complaints:', err);
      res.status(500).json({ message: err.message || 'Server error.' });
    }
  }
);

// Get complaints for department (by pincode, ward, department)
router.get('/department', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user.role !== 'department') return res.status(403).json({ message: 'Access denied.' });
    const complaints = await Complaint.find({
      'location.pincode': user.pincode,
      'location.ward': user.ward
    }).populate('citizen', 'name email').sort({ submittedAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Get complaints for citizen (my complaints)
router.get('/my', auth, async (req, res) => {
  try {
    console.log('GET /api/complaints/my - user:', req.user);
    const complaints = await Complaint.find({ citizen: req.user.id }).sort({ submittedAt: -1 });
    console.log(`GET /api/complaints/my - found ${complaints.length} complaints for user ${req.user.id}`);
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Get all complaints for a ward/pincode (for citizens to view)
router.get('/public', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const complaints = await Complaint.find({
      'location.pincode': user.pincode,
      'location.ward': user.ward
    }).populate('citizen', 'name').sort({ submittedAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Get complaint details
router.get('/:id', auth, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate('citizen', 'name email').populate('department', 'name departmentName');
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Department actions: Accept, Start Work, Mark Delayed, Resolve
router.patch('/:id/status', auth, requireRole('department'), upload.single('photo'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user.role !== 'department') return res.status(403).json({ message: 'Access denied.' });
    const { status, delayReason, message } = req.body;
    const update = { status, updatedAt: Date.now() };
    let statusMessage = message || '';
    let statusImages = [];
    if (status === 'Accepted') {
      update.department = user._id;
      statusMessage = statusMessage || 'Complaint accepted by department.';
    }
    if (status === 'Delayed') {
      update.delayReason = delayReason;
      statusMessage = statusMessage || `Delayed: ${delayReason}`;
    }
    if (status === 'In Progress' && req.file) {
      update.$push = { progressPhotos: `/uploads/${req.file.filename}` };
      statusImages.push(`/uploads/${req.file.filename}`);
      statusMessage = statusMessage || 'Work in progress photo uploaded.';
    }
    if (status === 'Resolved' && req.file) {
      update.finalPhoto = `/uploads/${req.file.filename}`;
      statusImages.push(`/uploads/${req.file.filename}`);
      statusMessage = statusMessage || 'Issue resolved. Final photo uploaded.';
    }

    // Update complaint status and push to statusHistory
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });

    // Update main fields
    Object.assign(complaint, update);
    // Push to statusHistory
    complaint.statusHistory = complaint.statusHistory || [];
    complaint.statusHistory.push({
      status,
      message: statusMessage,
      updatedAt: new Date(),
      updatedBy: user._id,
      images: statusImages
    });
    await complaint.save();

    // Real-time notification to citizen
    const { sendNotification } = require('../socket');
    if (complaint && complaint.citizen) {
      sendNotification(`${complaint.citizen}`, {
        type: 'complaint-status',
        message: `Your complaint status updated to ${status}`,
        complaintId: complaint._id,
        status,
        statusHistory: complaint.statusHistory
      });
    }

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Add comment to complaint
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const { text } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { user: req.user.id, text } } },
      { new: true }
    );
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
