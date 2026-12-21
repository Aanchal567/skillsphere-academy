import { useState } from 'react';
import { assetUrl } from '../api/client';
import { categoryStyle } from '../utils/categories';

// Course image with a branded gradient fallback if the image is missing or fails to load.
export default function CourseThumb({ course, className = '' }) {
  const [failed, setFailed] = useState(false);
  const { icon: Icon, from, to } = categoryStyle(course.category);

  if (!course.thumbnail || failed) {
    return (
      <div
        className={`relative grid place-items-center overflow-hidden ${className}`}
        style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
        role="img"
        aria-label={course.title}
      >
        <div className="bg-grid absolute inset-0 opacity-30" />
        <Icon className="relative h-14 w-14 text-white/90" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <img
      src={assetUrl(course.thumbnail)}
      alt={course.title}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
