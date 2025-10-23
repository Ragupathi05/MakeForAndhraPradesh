const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Get badges
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ badges: user.badges || [] });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Add badge (for demo, in real app this would be automatic)
router.post('/', auth, async (req, res) => {
  try {
    const { badge } = req.body;
    const user = await User.findByIdAndUpdate(req.user.id, { $addToSet: { badges: badge } }, { new: true });
    res.json({ badges: user.badges });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
