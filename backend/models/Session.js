const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a session title'],
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: 500
  },
  skill: {
    type: String,
    required: [true, 'Please specify the skill']
  },
  host: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  attendee: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  scheduledAt: {
    type: Date,
    required: [true, 'Please add a session date and time']
  },
  duration: {
    type: Number,
    required: [true, 'Please add session duration in minutes'],
    min: 15,
    max: 240
  },
  location: {
    type: String,
    required: [true, 'Please add a location']
  },
  meetingLink: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Session', sessionSchema);