const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  duration: { type: Number, min: 0, default: 10 }, // minutes
  videoUrl: { type: String, trim: true, default: '' }, // YouTube / Vimeo / direct mp4
  content: { type: String, trim: true, default: '' }, // lesson notes
  isPreview: { type: Boolean, default: false }, // visible without enrolling
});

const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  lessons: { type: [lessonSchema], default: [] },
});

const liveClassSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, trim: true, default: '', maxlength: 1000 },
  startsAt: { type: Date, required: true },
  durationMinutes: { type: Number, min: 1, max: 600, default: 60 },
  joinUrl: { type: String, required: true, trim: true },
  recordingUrl: { type: String, trim: true, default: '' },
  notes: { type: String, trim: true, default: '' },
});

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, unique: true, index: true },
    shortDescription: { type: String, required: true, trim: true, maxlength: 260 },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    price: { type: Number, required: true, min: 0 }, // INR (rupees)
    originalPrice: { type: Number, min: 0, default: 0 },
    thumbnail: { type: String, trim: true, default: '' },
    duration: { type: String, trim: true, default: '' }, // e.g. "48 hours"
    language: { type: String, default: 'English' },
    instructor: {
      name: { type: String, required: true, trim: true },
      title: { type: String, trim: true, default: '' },
      bio: { type: String, trim: true, default: '' },
    },
    learnOutcomes: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    modules: { type: [moduleSchema], default: [] },
    liveClasses: { type: [liveClassSchema], default: [] },
    lessonCount: { type: Number, default: 0 },
    // Sample ratings. Flagged so the UI can label them as demo data until real reviews exist.
    rating: { type: Number, min: 0, max: 5, default: 0 },
    ratingCount: { type: Number, min: 0, default: 0 },
    isDemoRating: { type: Boolean, default: true },
    enrolledCount: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

courseSchema.pre('validate', async function setSlug(next) {
  if (this.isModified('title') || !this.slug) {
    const base = slugify(this.title) || 'course';
    let candidate = base;
    let n = 1;
    // ensure uniqueness
    // eslint-disable-next-line no-await-in-loop
    while (await this.constructor.exists({ slug: candidate, _id: { $ne: this._id } })) {
      n += 1;
      candidate = `${base}-${n}`;
    }
    this.slug = candidate;
  }
  next();
});

courseSchema.pre('save', function countLessons(next) {
  this.lessonCount = this.modules.reduce((sum, m) => sum + m.lessons.length, 0);
  next();
});

courseSchema.index({ title: 'text', shortDescription: 'text' });

module.exports = mongoose.model('Course', courseSchema);
