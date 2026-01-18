const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Temporary OTP storage (production da Redis yoki DB ishlatiladi)
const otpStore = {};

// Send OTP (hozircha test uchun 55555)
router.post('/send-otp', async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: 'Telefon raqam kiritilmagan' });
    }

    // Test uchun doim 55555
    const otp = '55555';
    const expiresAt = Date.now() + 60000; // 1 daqiqa

    otpStore[phone] = { otp, expiresAt };

    console.log(`📱 OTP yuborildi: ${phone} -> ${otp}`);

    // Production da Eskiz.uz ga so'rov yuboriladi
    // const response = await axios.post('https://notify.eskiz.uz/api/message/sms/send', {...});

    res.json({ 
      message: 'OTP yuborildi',
      phone,
      // Test uchun OTP ni qaytarish (production da o'chiriladi!)
      otp: process.env.NODE_ENV === 'development' ? otp : undefined
    });

  } catch (error) {
    console.error('OTP send error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Verify OTP and Login/Register
router.post('/verify-otp', async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ message: 'Telefon va OTP kiritilmagan' });
    }

    // Check OTP
    const storedData = otpStore[phone];
    
    if (!storedData) {
      return res.status(400).json({ message: 'OTP topilmadi' });
    }

    if (Date.now() > storedData.expiresAt) {
      delete otpStore[phone];
      return res.status(400).json({ message: 'OTP muddati tugagan' });
    }

    if (storedData.otp !== otp) {
      return res.status(400).json({ message: 'Noto\'g\'ri OTP' });
    }

    // OTP to'g'ri, delete it
    delete otpStore[phone];

    // Check if user exists
    let user = await User.findOne({ phone });

    // If not, create new user
    if (!user) {
      user = new User({
        phone,
        name: `User ${phone.slice(-4)}`
      });
      await user.save();
      console.log('✅ Yangi foydalanuvchi yaratildi:', phone);
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, phone: user.phone },
      process.env.JWT_SECRET || 'default_secret_key',
      { expiresIn: '30d' }
    );

    res.json({
      message: 'Muvaffaqiyatli kirdingiz',
      token,
      user: {
        _id: user._id,
        phone: user.phone,
        name: user.name,
        avatar: user.avatar,
        userType: user.userType,
        isDriver: user.isDriver,
        isSeller: user.isSeller
      }
    });

  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// Get current user
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'Token topilmadi' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret_key');
    const user = await User.findById(decoded.userId).select('-__v');

    if (!user) {
      return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });
    }

    res.json({ user });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(401).json({ message: 'Token noto\'g\'ri' });
  }
});

module.exports = router;