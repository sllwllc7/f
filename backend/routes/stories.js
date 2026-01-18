const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Story = require('../models/Story');
const { authMiddleware } = require('../middleware/auth');

// Multer setup for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/stories/');
  },
  filename: (req, file, cb) => {
    cb(null, `story-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

// Get all active stories
router.get('/', async (req, res) => {
  try {
    const stories = await Story.find({
      isActive: true,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    res.json({ stories });
  } catch (error) {
    console.error('Get stories error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Create story (Admin only)
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { title, link } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Rasm yuklanmagan' });
    }

    const story = new Story({
      image: `/uploads/stories/${req.file.filename}`,
      title,
      link
    });

    await story.save();

    res.status(201).json({ 
      message: 'Story yaratildi',
      story 
    });

  } catch (error) {
    console.error('Create story error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Mark story as viewed
router.post('/:id/view', authMiddleware, async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({ message: 'Story topilmadi' });
    }

    // Check if user already viewed
    const alreadyViewed = story.views.some(
      view => view.userId.toString() === req.userId
    );

    if (!alreadyViewed) {
      story.views.push({ userId: req.userId });
      await story.save();
    }

    res.json({ message: 'Ko\'rildi' });

  } catch (error) {
    console.error('View story error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Delete story
router.delete('/:id', async (req, res) => {
  try {
    await Story.findByIdAndDelete(req.params.id);
    res.json({ message: 'Story o\'chirildi' });
  } catch (error) {
    console.error('Delete story error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

module.exports = router;