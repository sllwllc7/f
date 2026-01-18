const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    default: ''
  },
  avatar: {
    type: String,
    default: ''
  },
  userType: {
    type: String,
    enum: ['user', 'driver', 'seller', 'admin'],
    default: 'user'
  },
  isDriver: {
    type: Boolean,
    default: false
  },
  isSeller: {
    type: Boolean,
    default: false
  },
  driverInfo: {
    carModel: String,
    carNumber: String,
    carColor: String,
    licenseNumber: String,
    rating: { type: Number, default: 5.0 },
    totalRides: { type: Number, default: 0 },
    isActive: { type: Boolean, default: false },
    location: {
      type: { type: String, default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] } // [longitude, latitude]
    }
  },
  balance: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for geospatial queries
userSchema.index({ 'driverInfo.location': '2dsphere' });

module.exports = mongoose.model('User', userSchema);