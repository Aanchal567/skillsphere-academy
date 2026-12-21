import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, SearchX } from 'lucide-react';
import { api } from '../api/client';
import useAsync from '../hooks/useAsync';
import useEnroll from '../hooks/useEnroll';
import useEnrolledIds from '../hooks/useEnrolledIds';
import CourseCard from '../components/CourseCard';
import { CardSkeleton, ErrorState, EmptyState } from '../components/States';

const SORTS = [
  { value: '', label: 'Recommended' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top rated' },
];

export default function Courses() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'All';
  const sort = params.get('sort') || '';
  const urlSearch = params.get('search') || '';

  const [searchInput, setSearchInput] = useState(urlSearch);
  const { enroll, busyId } = useEnroll();
  const { enrolledIds, refreshEnrolled } = useEnrolledIds();

  // debounce typing -> URL param
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== urlSearch) update({ search: searchInput });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v && v !== 'All' ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const cats = useAsync(() => api.categories(), []);
  const list = useAsync(() => api.courses({ search: urlSearch, category, sort }), [urlSearch, category, sort]);

  const hasFilters = urlSearch || category !== 'All' || sort;
  const clear = () => {
    setSearchInput('');
    setParams({}, { replace: true });
  };

  const categoryNames = ['All', ...(cats.data?.categories.map((c) => c.name) || [])];

  return (
    <>
      <section className="relative overflow-hidden bg-navy-950 py-14 text-white">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-600/40 blur-3xl" />
        <div className="container-x relative">
          <h1 className="text-4xl font-extrabold !text-white sm:text-5xl">All Courses</h1>
          <p className="mt-3 max-w-xl text-navy-300">Find the right course, filter by category and compare prices to start learning today.</p>
        </div>
      </section>

      <section className="container-x py-10">
        {/* toolbar */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-300" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search courses, instructors, topics…"
              className="input !pl-11"
              aria-label="Search courses"
            />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-navy-400" />
            <label htmlFor="sort" className="sr-only">Sort courses</label>
            <select id="sort" value={sort} onChange={(e) => update({ sort: e.target.value })} className="input !w-auto !pr-9 font-semibold">
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>

        {/* category pills */}
        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Categories">
          {categoryNames.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={category === c}
              onClick={() => update({ category: c })}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                category === c ? 'border-brand-600 bg-brand-600 text-white shadow-sm' : 'border-navy-200 bg-white text-navy-700 hover:border-brand-400 hover:text-brand-700'
              }`}
            >
              {c}
            </button>
          ))}
          {hasFilters && (
            <button onClick={clear} className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50">
              <X className="h-4 w-4" /> Clear filters
            </button>
          )}
        </div>

        <p className="mt-6 text-sm font-semibold text-navy-400" aria-live="polite">
          {list.loading ? 'Loading courses…' : `${list.data?.count ?? 0} course${list.data?.count === 1 ? '' : 's'} found`}
        </p>

        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.loading && [0, 1, 2].map((i) => <CardSkeleton key={i} />)}
          {!list.loading && list.data?.courses.map((c) => (
            <CourseCard key={c._id} course={c} onEnroll={(course) => enroll(course, { onEnrolled: refreshEnrolled })} enrolling={busyId === c._id} enrolled={enrolledIds.has(c._id)} />
          ))}
        </div>

        {list.error && <ErrorState error={list.error} onRetry={list.reload} title="Couldn't load courses" />}
        {!list.loading && !list.error && list.data?.courses.length === 0 && (
          <EmptyState
            icon={SearchX}
            title="No courses match your search"
            text="Try a different keyword or clear the filters."
            action={hasFilters && <button onClick={clear} className="btn-primary">Clear filters</button>}
          />
        )}
      </section>
    </>
  );
}
