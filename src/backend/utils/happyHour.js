// the happy hour is checked in the local time of the restaurants
const TIME_ZONE = 'Europe/Bucharest';

// current time as HH:MM in the local time zone
function currentTime(now) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(now);
}

// is the happy hour of this restaurant row running right now
export function isHappyHourNow(restaurant, now = new Date()) {
  const { happy_hour_percent, happy_hour_start, happy_hour_end } = restaurant;
  if (!happy_hour_percent || !happy_hour_start || !happy_hour_end) return false;

  const current = currentTime(now);
  const start = happy_hour_start.slice(0, 5);
  const end = happy_hour_end.slice(0, 5);

  // normal window, for example 14:00 - 17:00
  if (start <= end) return current >= start && current < end;

  // window over midnight, for example 22:00 - 02:00
  return current >= start || current < end;
}

// price after the discount, rounded to a whole lej
export function discountedPrice(price, percent) {
  return Math.round((price * (100 - percent)) / 100);
}