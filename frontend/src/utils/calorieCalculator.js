// Calorie Rates Dictionary (calories burned per minute)
export const CALORIE_RATES = {
  Running: { Slow: 6, Medium: 10, Intense: 14 },
  Cycling: { Slow: 5, Medium: 8, Intense: 12 },
  Walking: { Slow: 3, Medium: 5, Intense: 7 },
  Yoga: { Slow: 2, Medium: 4, Intense: 6 },
  Swimming: { Slow: 7, Medium: 10, Intense: 15 },
  'Strength Training': { Slow: 5, Medium: 8, Intense: 12 },
  HIIT: { Slow: 8, Medium: 12, Intense: 18 },
  Other: { Slow: 4, Medium: 6, Intense: 8 },
};

/**
 * Calculates estimated calories burned.
 * @param {string} workoutType 
 * @param {number} duration (in minutes)
 * @param {string} intensity ('Slow', 'Medium', 'Intense')
 * @returns {number} estimated calories burned
 */
export const calculateCalories = (workoutType, duration, intensity) => {
  if (!workoutType || !duration || duration <= 0 || !intensity) {
    return 0;
  }
  const typeRates = CALORIE_RATES[workoutType] || CALORIE_RATES['Other'];
  const rate = typeRates[intensity] || typeRates['Medium'];
  return Math.round(duration * rate);
};
