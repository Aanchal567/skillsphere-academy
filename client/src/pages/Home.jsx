import { Link } from "react-router-dom";
import {
  ArrowRight,
  PlayCircle,
  Award,
  BookOpenCheck,
  Briefcase,
  Infinity as InfinityIcon,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import { api } from "../api/client";
import useAsync from "../hooks/useAsync";
import useEnroll from "../hooks/useEnroll";
import useEnrolledIds from "../hooks/useEnrolledIds";
import CourseCard from "../components/CourseCard";
import Newsletter from "../components/Newsletter";
import { SectionHeading } from "../components/ui";
import { CardSkeleton, ErrorState, EmptyState } from "../components/States";
import { categoryStyle } from "../utils/categories";

const stats = [
  { icon: BookOpenCheck, value: "6", label: "Career-ready courses" },
  { icon: Award, value: "100%", label: "Project based" },
];

const why = [
  {
    icon: Briefcase,
    title: "Industry-focused curriculum",
    text: "Courses designed around skills employers actually hire for, updated as tools evolve.",
  },
  {
    icon: BookOpenCheck,
    title: "Practical projects",
    text: "Every module ends with something you build, so you graduate with a portfolio, not just notes.",
  },
  {
    icon: InfinityIcon,
    title: "Lifetime access",
    text: "Learn at your own pace and revisit lessons whenever you need a refresher.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments",
    text: "Pay safely in INR through Razorpay. You are enrolled only after your payment is verified.",
  },
  {
    icon: TrendingUp,
    title: "Track your progress",
    text: "Your dashboard remembers where you stopped and shows how far you have come.",
  },
  {
    icon: Sparkles,
    title: "Expert instructors",
    text: "Learn from practitioners who build and ship real products every day.",
  },
];

export default function Home() {
  const courses = useAsync(
    () => api.courses({ sort: "popular", limit: 3 }),
    [],
  );
  const cats = useAsync(() => api.categories(), []);
  const { enroll, busyId } = useEnroll();
  const { enrolledIds, refreshEnrolled } = useEnrolledIds();

  return (
    <>
      {/* ------------------------------ HERO ------------------------------ */}
      <section className="relative overflow-hidden bg-white">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-brand-200/50 blur-3xl" />
        <div className="container-x relative grid items-center gap-14 py-16 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div className="animate-rise">
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" /> New batches open now
            </span>
            <h1 className="mt-5 text-5xl font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
              Learn Skills.
              <span className="block bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent">
                Build Your Future.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy-500">
              Upgrade your skills with industry-focused courses and practical
              projects.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/courses"
                className="btn-primary !px-7 !py-3.5 !text-base"
              >
                Explore Courses <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/about"
                className="btn-outline !px-6 !py-3.5 !text-base"
              >
                <PlayCircle className="h-5 w-5 text-brand-600" /> How it works
              </Link>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-navy-100 pt-8">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display text-2xl font-extrabold text-navy-950 sm:text-3xl">
                    {s.value}
                  </dd>
                  <p className="mt-0.5 text-xs font-semibold text-navy-400">
                    {s.label}
                  </p>
                </div>
              ))}
            </dl>
          </div>

          {/* decorative composition */}
          <div
            className="relative mx-auto hidden h-[30rem] w-full max-w-lg lg:block"
            aria-hidden="true"
          >
            <div className="absolute inset-x-6 top-6 bottom-6 rounded-[2.5rem] bg-gradient-to-br from-navy-950 via-navy-900 to-brand-800 shadow-lift" />
            <div className="bg-grid absolute inset-x-6 top-6 bottom-6 rounded-[2.5rem] opacity-30" />
            <div className="absolute left-0 top-16 w-60 animate-floaty rounded-2xl bg-white p-4 shadow-lift">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-100 text-brand-700">
                  <BookOpenCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-navy-400">
                    Course progress
                  </p>
                  <p className="font-display text-lg font-extrabold">
                    72% complete
                  </p>
                </div>
              </div>
              <div className="mt-3 h-2 rounded-full bg-navy-100">
                <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-brand-500 to-brand-700" />
              </div>
            </div>
            <div className="absolute bottom-20 right-0 w-56 animate-floaty-slow rounded-2xl bg-white p-4 shadow-lift">
              <div className="flex items-center gap-1 text-amber-400">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-2 text-sm font-bold text-navy-900">
                Build real projects
              </p>
              <p className="text-xs text-navy-400">Portfolio-ready outcomes</p>
            </div>
            <div className="absolute left-1/2 top-1/2 w-64 -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-white/10 p-5 text-white backdrop-blur-md">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-200">
                Today's lesson
              </p>
              <p className="mt-2 font-display text-lg font-bold leading-snug text-white">
                Building your first Express API
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-navy-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" /> 3 of 5
                steps done
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------- FEATURED COURSES ------------------------ */}
      <section className="bg-navy-50/60 py-20">
        <div className="container-x">
          <SectionHeading
            eyebrow="Featured"
            title="Start with our most popular courses"
            text="Hand-built curricula that take you from fundamentals to job-ready projects."
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.loading && [0, 1, 2].map((i) => <CardSkeleton key={i} />)}
            {courses.data?.courses.map((c) => (
              <CourseCard
                key={c._id}
                course={c}
                onEnroll={(course) =>
                  enroll(course, { onEnrolled: refreshEnrolled })
                }
                enrolling={busyId === c._id}
                enrolled={enrolledIds.has(c._id)}
              />
            ))}
          </div>
          {courses.error && (
            <ErrorState
              error={courses.error}
              onRetry={courses.reload}
              title="Couldn't load courses"
            />
          )}
          {courses.data?.courses.length === 0 && (
            <EmptyState
              title="No courses yet"
              text="Courses will appear here once they are published."
            />
          )}
          <div className="mt-10 text-center">
            <Link to="/courses" className="btn-dark !px-7">
              View all courses <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* --------------------------- CATEGORIES --------------------------- */}
      <section className="py-20">
        <div className="container-x">
          <SectionHeading
            eyebrow="Categories"
            title="Explore popular categories"
            text="Pick a path and learn at your own pace."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cats.loading &&
              [0, 1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-36 rounded-2xl" />
              ))}
            {cats.data?.categories.map((c) => {
              const { icon: Icon, from, to } = categoryStyle(c.name);
              return (
                <Link
                  key={c.name}
                  to={`/courses?category=${encodeURIComponent(c.name)}`}
                  className="group relative overflow-hidden rounded-2xl p-6 text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
                  style={{
                    background: `linear-gradient(135deg, ${from}, ${to})`,
                  }}
                >
                  <div className="bg-grid absolute inset-0 opacity-20" />
                  <Icon
                    className="relative h-9 w-9 transition-transform group-hover:scale-110"
                    strokeWidth={1.6}
                  />
                  <h3 className="relative mt-8 font-display text-xl font-bold !text-white">
                    {c.name}
                  </h3>
                  <p className="relative mt-1 flex items-center justify-between text-sm font-semibold text-white/80">
                    {c.count} {c.count === 1 ? "course" : "courses"}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </p>
                </Link>
              );
            })}
          </div>
          {cats.error && (
            <ErrorState error={cats.error} onRetry={cats.reload} />
          )}
        </div>
      </section>

      {/* ---------------------------- WHY CHOOSE US ---------------------------- */}
      <section className="bg-navy-950 py-20 text-white">
        <div className="container-x">
          <div className="max-w-2xl">
            <span className="eyebrow !bg-brand-600/25 !text-brand-200">
              Why SkillSphere
            </span>
            <h2 className="mt-3 text-3xl font-extrabold !text-white sm:text-4xl">
              Built for learners who want results
            </h2>
            <p className="mt-3 text-navy-300">
              We focus on outcomes: skills you can use, projects you can show
              and a learning experience that respects your time.
            </p>
          </div>
          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl bg-navy-800 sm:grid-cols-2 lg:grid-cols-3">
            {why.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="group bg-navy-950 p-7 transition-colors hover:bg-navy-900"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600/20 text-brand-300 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold !text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-300">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}
