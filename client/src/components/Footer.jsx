import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "./Logo";

const col = (title, items) => (
  <div>
    <h4 className="mb-4 font-sans text-sm font-extrabold uppercase tracking-wider text-white">
      {title}
    </h4>
    <ul className="space-y-2.5">
      {items.map(([label, to]) => (
        <li key={label}>
          <Link
            to={to}
            className="text-sm text-navy-300 transition hover:text-white"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-navy-300">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Industry-focused courses and practical projects to help you learn
            skills, build a portfolio and grow your career.
          </p>
          <p className="mt-5 text-sm font-bold text-white">Aanchal Verma</p>
        </div>

        {col("Explore", [
          ["Home", "/"],
          ["All Courses", "/courses"],
          ["About Us", "/about"],
          ["Contact", "/contact"],
        ])}
        {col("Account", [
          ["Login", "/login"],
          ["Sign Up", "/register"],
          ["My Dashboard", "/dashboard"],
        ])}

        <div>
          <h4 className="mb-4 font-sans text-sm font-extrabold uppercase tracking-wider text-white">
            Get in touch
          </h4>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
              <a
                className="hover:text-white"
                href="mailto:aanchalv201@gmail.com"
              >
                aanchalv201@gmail.com
              </a>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
              <a className="hover:text-white" href="tel:+91987761872">
                +91 987761872
              </a>
            </li>
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />{" "}
              India
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-800">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs sm:flex-row">
          <p>
            © {new Date().getFullYear()} SkillSphere Academy. All rights
            reserved.
          </p>
          <p>Founded by Aanchal Verma</p>
        </div>
      </div>
    </footer>
  );
}
