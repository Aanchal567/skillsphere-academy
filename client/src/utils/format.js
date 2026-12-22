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

// Converts a YouTube / Vimeo link into an embeddable URL; returns null for direct video files.
export const toEmbedUrl = (url = '') => {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
};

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
