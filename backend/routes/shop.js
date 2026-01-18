const express = require('express');
const router = express.Router();
const Shop = require('../models/Shop');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

// Get all shops
router.get('/', async (req, res) => {
  try {
    const shops = await Shop.find({ isActive: true })
      .populate('owner', 'name phone')
      .sort({ createdAt: -1 });

    res.json({ shops });
  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Get shop by ID
router.get('/:id', async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id)
      .populate('owner', 'name phone');

    if (!shop) {
      return res.status(404).json({ message: 'Do\'kon topilmadi' });
    }

    res.json({ shop });
  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Create shop
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, description, phone, address, categories } = req.body;

    // Check if user already has a shop
    const existingShop = await Shop.findOne({ owner: req.userId });
    if (existingShop) {
      return res.status(400).json({ message: 'Sizda allaqachon do\'kon bor' });
    }

    const shop = new Shop({
      owner: req.userId,
      name,
      description,
      phone,
      address,
      categories: categories || []
    });

    await shop.save();

    // Update user
    const user = await User.findById(req.userId);
    user.isSeller = true;
    await user.save();

    res.status(201).json({
      message: 'Do\'kon yaratildi',
      shop
    });

  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Update shop
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);

    if (!shop) {
      return res.status(404).json({ message: 'Do\'kon topilmadi' });
    }

    if (shop.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Ruxsat yo\'q' });
    }

    Object.assign(shop, req.body);
    await shop.save();

    res.json({
      message: 'Do\'kon yangilandi',
      shop
    });

  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Get my shop
router.get('/my/shop', authMiddleware, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.userId });

    if (!shop) {
      return res.status(404).json({ message: 'Do\'koningiz yo\'q' });
    }

    res.json({ shop });
  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

module.exports = router;