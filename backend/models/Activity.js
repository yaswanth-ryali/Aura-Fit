const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    workoutType: {
      type: String,
      required: [true, 'Please select a workout type'],
      enum: [
        'Running',
        'Walking',
        'Cycling',
        'Yoga',
        'Swimming',
        'Strength Training',
        'HIIT',
        'Other'
      ],
    },
    duration: {
      type: Number,
      required: [true, 'Please specify the duration in minutes'],
      min: [1, 'Duration must be greater than 0'],
    },
    intensity: {
      type: String,
      required: [true, 'Please select the intensity'],
      enum: ['Slow', 'Medium', 'Intense'],
    },
    date: {
      type: Date,
      required: [true, 'Please select a date'],
      default: Date.now,
    },
    caloriesBurned: {
      type: Number,
      required: true,
      min: [0, 'Calories burned cannot be negative'],
    }
  },
  {
    timestamps: true // Creates 'createdAt' and 'updatedAt' automatically
  }
);

const MongooseActivity = mongoose.model('Activity', activitySchema);

// Dynamic Proxy Export to handle transparent fallback
const ActivityProxy = new Proxy(MongooseActivity, {
  get: (target, prop) => {
    if (process.env.MOCK_DB_MODE === 'true') {
      const mockDb = require('../config/mockDb');
      return mockDb.MockActivity[prop];
    }
    return target[prop];
  }
});

module.exports = ActivityProxy;
