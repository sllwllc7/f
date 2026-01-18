const express = require('express');
const router = express.Router();
const Ride = require('../models/Ride');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

// Calculate price based on distance
const calculatePrice = (distance) => {
  const basePrice = 5000; // Boshlang'ich narx
  const pricePerKm = 2000; // Har km uchun
  return basePrice + (distance * pricePerKm);
};

// Request a ride
router.post('/request', authMiddleware, async (req, res) => {
  try {
    const { pickupLocation, dropoffLocation, distance, duration } = req.body;

    const price = calculatePrice(distance);

    const ride = new Ride({
      passenger: req.userId,
      pickupLocation,
      dropoffLocation,
      distance,
      duration,
      price,
      status: 'pending'
    });

    await ride.save();

    // Find nearby drivers (5km radius)
    const drivers = await User.find({
      isDriver: true,
      'driverInfo.isActive': true,
      'driverInfo.location': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: pickupLocation.coordinates.coordinates
          },
          $maxDistance: 5000 // 5km
        }
      }
    }).limit(10);

    // Haqiqiy real-time da Socket.IO orqali driverlar ga notification yuboriladi

    res.status(201).json({
      message: 'Taxi so\'rovi yaratildi',
      ride: await ride.populate('passenger', 'name phone'),
      availableDrivers: drivers.length
    });

  } catch (error) {
    console.error('Request ride error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Get ride by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id)
      .populate('passenger', 'name phone avatar')
      .populate('driver', 'name phone avatar driverInfo.carModel driverInfo.carNumber driverInfo.rating');

    if (!ride) {
      return res.status(404).json({ message: 'Safar topilmadi' });
    }

    res.json({ ride });

  } catch (error) {
    console.error('Get ride error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Driver accepts ride
router.post('/:id/accept', authMiddleware, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return res.status(404).json({ message: 'Safar topilmadi' });
    }

    if (ride.status !== 'pending') {
      return res.status(400).json({ message: 'Bu safar allaqachon qabul qilingan' });
    }

    ride.driver = req.userId;
    ride.status = 'accepted';
    await ride.save();

    // Socket.IO orqali passenger ga notification

    res.json({
      message: 'Safar qabul qilindi',
      ride: await ride.populate('driver passenger')
    });

  } catch (error) {
    console.error('Accept ride error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Update ride status
router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return res.status(404).json({ message: 'Safar topilmadi' });
    }

    ride.status = status;

    if (status === 'completed') {
      ride.completedAt = new Date();
      
      // Update driver stats
      const driver = await User.findById(ride.driver);
      driver.driverInfo.totalRides += 1;
      await driver.save();
    }

    await ride.save();

    res.json({
      message: 'Status yangilandi',
      ride
    });

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Rate driver
router.post('/:id/rate', authMiddleware, async (req, res) => {
  try {
    const { rating, feedback } = req.body;
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return res.status(404).json({ message: 'Safar topilmadi' });
    }

    if (ride.passenger.toString() !== req.userId) {
      return res.status(403).json({ message: 'Ruxsat yo\'q' });
    }

    ride.rating = rating;
    ride.feedback = feedback;
    await ride.save();

    // Update driver rating
    const driver = await User.findById(ride.driver);
    const allRides = await Ride.find({ 
      driver: ride.driver, 
      rating: { $exists: true } 
    });
    
    const avgRating = allRides.reduce((sum, r) => sum + r.rating, 0) / allRides.length;
    driver.driverInfo.rating = avgRating;
    await driver.save();

    res.json({ message: 'Baho qo\'shildi' });

  } catch (error) {
    console.error('Rate driver error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Get user's rides
router.get('/my/rides', authMiddleware, async (req, res) => {
  try {
    const rides = await Ride.find({
      $or: [
        { passenger: req.userId },
        { driver: req.userId }
      ]
    })
      .populate('passenger', 'name phone')
      .populate('driver', 'name phone driverInfo.carModel')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ rides });

  } catch (error) {
    console.error('Get my rides error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

module.exports = router;