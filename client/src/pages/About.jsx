import { Link } from 'react-router-dom';
import { Target, Heart, Rocket, ArrowRight, Search, CreditCard, PlayCircle } from 'lucide-react';
import { SectionHeading } from '../components/ui';

const values = [
  { icon: Target, title: 'Outcome first', text: 'Every course is designed backwards from a real job skill or a project you can show.' },
  { icon: Heart, title: 'Learner friendly', text: 'Short lessons, clear explanations and a dashboard that keeps you motivated.' },
  { icon: Rocket, title: 'Always improving', text: 'We keep updating content as tools and industry practices change.' },
];

const steps = [
  { icon: Search, title: 'Choose a course', text: 'Browse by category and compare levels, duration and prices in INR.' },
  { icon: CreditCard, title: 'Pay securely', text: 'Checkout with Razorpay. You are enrolled only after your payment is verified.' },
  { icon: PlayCircle, title: 'Start learning', text: 'Open your dashboard, watch lessons and track your progress.' },
];

export default function About() {
  return (
    <>
      <section className="relative overflow-hidden bg-navy-950 py-20 text-white">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-600/40 blur-3xl" />
        <div className="container-x relative max-w-3xl">
          <span className="eyebrow !bg-brand-600/25 !text-brand-200">About us</span>
          <h1 className="mt-4 text-4xl font-extrabold !text-white sm:text-6xl">We help people turn skills into careers.</h1>
          <p className="mt-5 text-lg text-navy-200">SkillSphere Academy is an online learning platform focused on practical, industry-ready skills in technology, design and marketing.</p>
        </div>
      </section>

      <section className="container-x py-20">
        <SectionHeading eyebrow="What we believe" title="Learning should lead somewhere" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {values.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-7 transition hover:-translate-y-1 hover:shadow-lift">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon className="h-6 w-6" /></span>
              <h3 className="mt-5 text-xl font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-navy-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-navy-50/60 py-20">
        <div className="container-x">
          <SectionHeading eyebrow="How it works" title="From sign-up to certificate-worthy skills in three steps" />
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative rounded-2xl bg-white p-7 shadow-card">
                <span className="absolute right-5 top-4 font-display text-6xl font-extrabold text-navy-50">{i + 1}</span>
                <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-navy-950 text-white"><Icon className="h-6 w-6" /></span>
                <h3 className="relative mt-5 text-xl font-bold">{title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-navy-500">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 text-center">
            <Link to="/courses" className="btn-primary !px-7 !py-3.5">Browse courses <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
