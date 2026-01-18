const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Shop = require('../models/Shop');
const { authMiddleware } = require('../middleware/auth');

// Get all products
router.get('/', async (req, res) => {
  try {
    const { shopId, category, search } = req.query;
    
    let query = { isAvailable: true };
    
    if (shopId) query.shop = shopId;
    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };

    const products = await Product.find(query)
      .populate('shop', 'name logo')
      .sort({ createdAt: -1 });

    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('shop', 'name phone address logo');

    if (!product) {
      return res.status(404).json({ message: 'Mahsulot topilmadi' });
    }

    // Increment views
    product.views += 1;
    await product.save();

    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Create product
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { shopId, name, description, price, category, stock, images } = req.body;

    const shop = await Shop.findById(shopId);
    
    if (!shop) {
      return res.status(404).json({ message: 'Do\'kon topilmadi' });
    }

    if (shop.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Ruxsat yo\'q' });
    }

    const product = new Product({
      shop: shopId,
      name,
      description,
      price,
      category,
      stock,
      images: images || []
    });

    await product.save();

    // Update shop product count
    shop.totalProducts += 1;
    await shop.save();

    res.status(201).json({
      message: 'Mahsulot yaratildi',
      product
    });

  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Update product
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('shop');

    if (!product) {
      return res.status(404).json({ message: 'Mahsulot topilmadi' });
    }

    if (product.shop.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Ruxsat yo\'q' });
    }

    Object.assign(product, req.body);
    await product.save();

    res.json({
      message: 'Mahsulot yangilandi',
      product
    });

  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Delete product
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('shop');

    if (!product) {
      return res.status(404).json({ message: 'Mahsulot topilmadi' });
    }

    if (product.shop.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Ruxsat yo\'q' });
    }

    await product.deleteOne();

    // Update shop product count
    const shop = await Shop.findById(product.shop._id);
    shop.totalProducts = Math.max(0, shop.totalProducts - 1);
    await shop.save();

    res.json({ message: 'Mahsulot o\'chirildi' });

  } catch (error) {
    res.status(500).json({ message: 'Server xatosi' });
  }
});

module.exports = router;