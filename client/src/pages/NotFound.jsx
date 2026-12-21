import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Compass className="h-8 w-8" /></span>
        <p className="mt-6 font-display text-7xl font-extrabold text-navy-950">404</p>
        <h1 className="mt-2 text-2xl font-bold">This page took a wrong turn</h1>
        <p className="mt-2 text-navy-500">The page you are looking for does not exist or has moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/" className="btn-primary">Go home</Link>
          <Link to="/courses" className="btn-outline">Browse courses</Link>
        </div>
      </div>
    </div>
  );
}
