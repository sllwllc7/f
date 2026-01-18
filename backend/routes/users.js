const express = require('express');
const router = express.Router();
const multer = require('multer');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: 'uploads/avatars/',
  filename: (req, file, cb) => {
    cb(null, `avatar-${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage });

// Update profile
router.patch('/profile', authMiddleware, async (req, res) => {
  try {
    const { name } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      { name },
      { new: true }
    ).select('-__v');

    res.json({ message: 'Profil yangilandi', user });
  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Become driver
router.post('/become-driver', authMiddleware, async (req, res) => {
  try {
    const { carModel, carNumber, carColor, licenseNumber } = req.body;
    
    const user = await User.findById(req.userId);
    user.isDriver = true;
    user.driverInfo = {
      carModel,
      carNumber,
      carColor,
      licenseNumber,
      rating: 5.0,
      totalRides: 0,
      isActive: false
    };
    
    await user.save();

    res.json({ message: 'Siz haydovchi bo\'ldingiz', user });
  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Toggle driver status
router.patch('/driver/toggle', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user.isDriver) {
      return res.status(400).json({ message: 'Siz haydovchi emassiz' });
    }

    user.driverInfo.isActive = !user.driverInfo.isActive;
    await user.save();

    res.json({ 
      message: user.driverInfo.isActive ? 'Faol' : 'Nofaol',
      isActive: user.driverInfo.isActive 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Update driver location
router.patch('/driver/location', authMiddleware, async (req, res) => {
  try {
    const { longitude, latitude } = req.body;
    
    const user = await User.findById(req.userId);
    
    if (!user.isDriver) {
      return res.status(400).json({ message: 'Siz haydovchi emassiz' });
    }

    user.driverInfo.location = {
      type: 'Point',
      coordinates: [longitude, latitude]
    };
    
    await user.save();

    res.json({ message: 'Joylashuv yangilandi' });
  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

module.exports = router;