export const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

export const dateFmt = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const minutesFmt = (m) => {
  if (!m) return '';
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h}h ${r}m` : `${h}h`;
};

export const discountPct = (price, original) =>
  original && original > price ? Math.round(((original - price) / original) * 100) : 0;

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

const IST_OFFSET_MS = 330 * 60 * 1000; // UTC+05:30

// Converts a UTC Date/ISO string into "YYYY-MM-DDTHH:mm" in IST for <input type="datetime-local">.
export const toIstInputValue = (d) => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 16);
};

// Converts an IST "YYYY-MM-DDTHH:mm" string into an ISO UTC string.
export const fromIstInputValue = (val) => {
  if (!val) return '';
  const date = new Date(`${val}:00+05:30`);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
};

// Formats a Date/ISO string in India Standard Time (IST).
export const formatIstDateTime = (d) => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })} IST`;
};

// Formats a Date/ISO string as "Monday, 5 Jan, 7:00 PM IST".
export const formatNextClassIst = (d) => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  const weekday = date.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long' });
  const dayMonth = date.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' });
  const time = date.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
  return `${weekday}, ${dayMonth}, ${time} IST`;
};

// Returns a human-readable live countdown to startsAt.
export const formatCountdown = (startsAt, nowMs = Date.now()) => {
  const diff = new Date(startsAt).getTime() - nowMs;
  if (diff <= 0) return 'Class is live now';
  const totalMins = Math.ceil(diff / 60000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;
  if (days > 0) return `starts in ${days} day${days === 1 ? '' : 's'}${hours ? ` ${hours} hour${hours === 1 ? '' : 's'}` : ''}`;
  if (hours > 0) return `starts in ${hours} hour${hours === 1 ? '' : 's'}${mins ? ` ${mins} min` : ''}`;
  return `starts in ${mins} minute${mins === 1 ? '' : 's'}`;
};

// Returns the next upcoming or currently in-progress class from liveClasses.
export const getNextClass = (liveClasses = [], nowMs = Date.now()) => {
  const upcoming = (liveClasses || [])
    .filter((lc) => new Date(lc.startsAt).getTime() + (lc.durationMinutes || 60) * 60000 >= nowMs)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  return upcoming[0] || null;
};
