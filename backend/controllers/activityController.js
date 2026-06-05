const Activity = require('../models/Activity');

// Calorie Rates Dictionary
const rates = {
  'Running': { Slow: 6, Medium: 10, Intense: 14 },
  'Cycling': { Slow: 5, Medium: 8, Intense: 12 },
  'Walking': { Slow: 3, Medium: 5, Intense: 7 },
  'Yoga': { Slow: 2, Medium: 4, Intense: 6 },
  'Swimming': { Slow: 7, Medium: 10, Intense: 15 },
  'Strength Training': { Slow: 5, Medium: 8, Intense: 12 },
  'HIIT': { Slow: 8, Medium: 12, Intense: 18 },
  'Other': { Slow: 4, Medium: 6, Intense: 8 }
};

// Helper function to calculate calories burned
const calculateCalories = (workoutType, duration, intensity) => {
  const workoutRates = rates[workoutType] || rates['Other'];
  const rate = workoutRates[intensity] || workoutRates['Medium'];
  return duration * rate;
};

// @desc    Get all activities for the logged-in user
// @route   GET /api/activities
// @access  Private
const getActivities = async (req, res) => {
  try {
    const { search, startDate, endDate, sortBy, sortOrder, page, limit } = req.query;

    // Build Query
    const query = { userId: req.user._id };

    // Search by workout type (case insensitive matching)
    if (search) {
      query.workoutType = { $regex: search, $options: 'i' };
    }

    // Filter by date range
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        // Extend to end of the day
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    // Pagination
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Sorting
    const sortField = sortBy || 'date';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    const sortOption = { [sortField]: sortDirection };

    // Fetch activities and counts
    const total = await Activity.countDocuments(query);
    const activities = await Activity.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);

    // Also get all activities (unpaginated) for dashboard metrics or charts if query specifies it
    // Or we can return separate summary metrics. Returning a simple JSON.
    res.status(200).json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      activities,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get a single activity
// @route   GET /api/activities/:id
// @access  Private
const getActivityById = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    // Check ownership
    if (activity.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'User not authorized' });
    }

    res.status(200).json({ success: true, activity });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create a new activity
// @route   POST /api/activities
// @access  Private
const createActivity = async (req, res) => {
  try {
    const { workoutType, duration, intensity, date } = req.body;

    if (!workoutType || !duration || !intensity) {
      return res.status(400).json({ success: false, message: 'Please add all required fields' });
    }

    if (duration <= 0) {
      return res.status(400).json({ success: false, message: 'Duration must be greater than 0' });
    }

    // Auto calculate calories
    const caloriesBurned = calculateCalories(workoutType, duration, intensity);

    const activity = await Activity.create({
      userId: req.user._id,
      workoutType,
      duration: Number(duration),
      intensity,
      date: date || new Date(),
      caloriesBurned,
    });

    res.status(201).json({ success: true, activity });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update an activity
// @route   PUT /api/activities/:id
// @access  Private
const updateActivity = async (req, res) => {
  try {
    const { workoutType, duration, intensity, date } = req.body;

    let activity = await Activity.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    // Check ownership
    if (activity.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'User not authorized' });
    }

    // If variables change, recalculate calories
    const finalWorkoutType = workoutType || activity.workoutType;
    const finalDuration = duration !== undefined ? Number(duration) : activity.duration;
    const finalIntensity = intensity || activity.intensity;

    if (finalDuration <= 0) {
      return res.status(400).json({ success: false, message: 'Duration must be greater than 0' });
    }

    const caloriesBurned = calculateCalories(finalWorkoutType, finalDuration, finalIntensity);

    const updatedData = {
      workoutType: finalWorkoutType,
      duration: finalDuration,
      intensity: finalIntensity,
      date: date || activity.date,
      caloriesBurned,
    };

    activity = await Activity.findByIdAndUpdate(req.params.id, updatedData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, activity });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete an activity
// @route   DELETE /api/activities/:id
// @access  Private
const deleteActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    // Check ownership
    if (activity.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'User not authorized' });
    }

    await activity.deleteOne();

    res.status(200).json({ success: true, message: 'Activity removed' });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
};
