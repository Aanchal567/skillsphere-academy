import { Link } from 'react-router-dom';
import { Clock, BarChart2, User, ArrowRight, Loader2, Video, Calendar } from 'lucide-react';
import CourseThumb from './CourseThumb';
import Rating from './Rating';
import { inr, discountPct, formatNextClassIst, getNextClass } from '../utils/format';

export default function CourseCard({ course, onEnroll, enrolling = false, enrolled = false }) {
  const off = discountPct(course.price, course.originalPrice);
  const path = `/courses/${course.slug || course._id}`;
  const classCount = (course.liveClasses || []).length;
  const nextClass = getNextClass(course.liveClasses);

  return (
    <article className="group card flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
      <Link to={path} className="relative block overflow-hidden" tabIndex={-1} aria-hidden="true">
        <CourseThumb course={course} className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-navy-900 shadow-sm">
          {course.category}
        </span>
        {off > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-brand-600 px-2.5 py-1 text-xs font-extrabold text-white shadow-sm">
            {off}% OFF
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`chip ${course.level === 'Beginner' ? '!bg-emerald-50 !text-emerald-700' : course.level === 'Intermediate' ? '!bg-amber-50 !text-amber-700' : '!bg-rose-50 !text-rose-700'}`}
          >
            <BarChart2 className="mr-1 h-3.5 w-3.5" />
            {course.level}
          </span>
          <Rating value={course.rating} count={course.ratingCount} isDemo={course.isDemoRating} />
        </div>

        <h3 className="mt-3 text-lg font-bold leading-snug">
          <Link to={path} className="transition-colors hover:text-brand-700">{course.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-navy-500">{course.shortDescription}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-navy-500">
          <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-brand-500" />{course.instructor?.name}</span>
          {course.duration && <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-brand-500" />{course.duration}</span>}
          {classCount > 0 && <span className="inline-flex items-center gap-1.5"><Video className="h-3.5 w-3.5 text-brand-500" />{classCount} live {classCount === 1 ? 'class' : 'classes'}</span>}
          {nextClass && <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-brand-500" />{formatNextClassIst(nextClass.startsAt)}</span>}
        </div>

        <div className="mt-5 flex items-end justify-between border-t border-navy-100 pt-4">
          <div>
            <p className="font-display text-2xl font-extrabold text-navy-950">{course.price === 0 ? 'Free' : inr(course.price)}</p>
            {course.originalPrice > course.price && (
              <p className="text-xs font-semibold text-navy-300 line-through">{inr(course.originalPrice)}</p>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link to={path} className="btn-outline !px-3">
            View Details
          </Link>
          {enrolled ? (
            <Link to={`/dashboard/learn/${course._id}`} className="btn-dark !px-3">
              <Video className="h-4 w-4" /> Live classes
            </Link>
          ) : (
            <button onClick={() => onEnroll?.(course)} disabled={enrolling} className="btn-primary !px-3">
              {enrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Enroll Now <ArrowRight className="h-4 w-4" /></>}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
