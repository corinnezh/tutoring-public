// src/utils/pricing.ts
export const PRICING = {
  year11: {
    perCourse: 74000, // $740 in cents
    bothCourses: 145000, // $1450 in cents
  },
  year12: {
    // Add if you have Year 12 pricing
    perCourse: 74000,
    bothCourses: 145000,
  },
  trialLessons: 2, // Number of free trial lessons
} as const;