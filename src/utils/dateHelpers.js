// Date utility functions for the client side

export function formatDateForDisplay(dateString) {
  if (!dateString) return 'TBA';

  const date = new Date(dateString);
  const now = new Date();

  // If same year, don't show year
  const options = {
    month: 'short',
    day: 'numeric',
    ...(date.getFullYear() !== now.getFullYear() && { year: 'numeric' })
  };

  return date.toLocaleDateString('en-US', options);
}

export function formatDateRange(startString, endString, displayString) {
  // If we have a nice display string from preprocessing, use it
  if (displayString && !displayString.includes('T')) {
    return displayString;
  }

  if (!startString || !endString) return displayString || 'TBA';

  const start = new Date(startString);
  const end = new Date(endString);

  // If same day
  if (start.toDateString() === end.toDateString()) {
    return formatDateForDisplay(startString);
  }

  // If date range
  return `${formatDateForDisplay(startString)} - ${formatDateForDisplay(endString)}`;
}

export function isEventInNextTwoWeeks(startString, endString) {
  if (!startString) return false;

  const now = new Date();
  const twoWeeksFromNow = new Date();
  twoWeeksFromNow.setDate(now.getDate() + 14);

  const start = new Date(startString);
  const end = endString ? new Date(endString) : start;

  // Event is in next 2 weeks if it starts before 2 weeks from now
  // and hasn't ended yet
  return start <= twoWeeksFromNow && end >= now;
}

export function getTimeContextLabel(timeContext) {
  const labels = {
    'thisWeekend': 'This Weekend',
    'nextWeek': 'Next Week',
    'next2Weeks': 'Week After',
    'upcoming': 'Upcoming'
  };

  return labels[timeContext] || 'Upcoming';
}

export function getDayOfWeek(dateString) {
  if (!dateString) return '';

  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

export function getTimeUntil(dateString) {
  if (!dateString) return '';

  const now = new Date();
  const date = new Date(dateString);
  const diffTime = date - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'Happening now';
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays < 7) return `In ${diffDays} days`;
  if (diffDays < 14) return 'Next week';
  return `In ${Math.floor(diffDays / 7)} weeks`;
}
