// Helpers that decide which parts of a course are safe to show to whom.

// Public view: lesson videos / notes are removed unless the lesson is a free preview,
// and live class join/recording URLs are always stripped.
const toPublicCourse = (course) => {
  const obj = typeof course.toObject === 'function' ? course.toObject() : { ...course };
  obj.modules = (obj.modules || []).map((m) => ({
    ...m,
    lessons: (m.lessons || []).map((l) => {
      if (l.isPreview) return l;
      const { videoUrl, content, ...rest } = l; // eslint-disable-line no-unused-vars
      return rest;
    }),
  }));
  obj.liveClasses = (obj.liveClasses || []).map((lc) => {
    const { joinUrl, recordingUrl, ...rest } = lc; // eslint-disable-line no-unused-vars
    return rest;
  });
  return obj;
};

const progressPercent = (completedCount, lessonCount) => {
  if (!lessonCount) return 0;
  return Math.min(100, Math.round((completedCount / lessonCount) * 100));
};

const allLessonIds = (course) =>
  course.modules.flatMap((m) => m.lessons.map((l) => l._id.toString()));

module.exports = { toPublicCourse, progressPercent, allLessonIds };
