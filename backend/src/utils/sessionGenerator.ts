// src/utils/sessionGenerator.ts

export function generateSessions(
  classId: string, // CHANGED: was courseOfferingId
  startDate: Date,
  endDate: Date,
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday',
  startTime: string, // Format: "HH:MM"
  durationMinutes: number,
  meetingLink?: string | null
) {
  const sessions = [];
  const dayMap: { [key: string]: number } = {
    sunday: 0,
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6,
  };

  const targetDay = dayMap[dayOfWeek.toLowerCase()];
  const [hours, minutes] = startTime.split(':').map(Number);

  // Find the first occurrence of the target day
  let currentDate = new Date(startDate);
  while (currentDate.getDay() !== targetDay) {
    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Generate sessions for each week until endDate
  while (currentDate <= endDate) {
    const sessionDate = new Date(currentDate);
    sessionDate.setHours(hours, minutes, 0, 0);

    sessions.push({
      classId, // CHANGED: was courseOfferingId
      scheduledAt: sessionDate,
      durationMinutes,
      meetingLink,
      status: 'scheduled' as const,
    });

    // Move to next week
    currentDate.setDate(currentDate.getDate() + 7);
  }

  return sessions;
}