// Helpers that decide which parts of a course are safe to show to whom.

// Public view: live class join/recording URLs and any legacy module fields are always stripped.
const toPublicCourse = (course) => {
  const obj = typeof course.toObject === 'function' ? course.toObject() : { ...course };
  delete obj.modules;
  delete obj.lessonCount;
  obj.liveClasses = (obj.liveClasses || []).map((lc) => {
    const { joinUrl, recordingUrl, ...rest } = lc; // eslint-disable-line no-unused-vars
    return rest;
  });
  return obj;
};

// Returns the next upcoming (or currently in-progress) live class, without secret URLs.
const getNextClass = (liveClasses = [], now = Date.now()) => {
  const upcoming = liveClasses
    .filter((lc) => new Date(lc.startsAt).getTime() + (lc.durationMinutes || 60) * 60000 >= now)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  if (!upcoming.length) return null;
  const { _id, title, startsAt, durationMinutes, platform } = upcoming[0];
  return { _id, title, startsAt, durationMinutes, platform };
};

module.exports = { toPublicCourse, getNextClass };
