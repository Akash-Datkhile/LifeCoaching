const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  Name: 
  { 
    type: String, 
    required: true, 
    trim: true 
  },
  email: 
  { 
    type: String, 
    required: true,
    unique: true,
    lowercase: true,
    trim: true 
  },
  phone:
  { 
    type: String, 
    required: true, 
    trim: true 
  },
  password: 
  { 
    type: String, 
    required: true 
  },
  profilePicture: 
  { 
    type: String, 
    default: '' 
  },
  hasPaid: 
  { 
    type: Boolean, 
    default: false 
  }, // Set to true on registration in this specific flow
  completedSessions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session'
  }],
  createdAt: 
  { type: Date, 
    default: Date.now 
  } // Critical for Drip Feed logic
});

module.exports = mongoose.model('User', UserSchema);