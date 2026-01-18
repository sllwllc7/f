const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'Token topilmadi' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret_key');
    req.userId = decoded.userId;
    req.phone = decoded.phone;
    
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token noto\'g\'ri' });
  }
};

module.exports = { authMiddleware };