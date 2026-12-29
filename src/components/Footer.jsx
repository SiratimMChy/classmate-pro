"use client";

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';

const ACADEMIC_LINKS = [
  { to: '/study-materials', label: 'Study Materials' },
  { to: '/previous-questions', label: 'Previous Questions' },
  { to: '/submit-question', label: 'Submit Question' },
  { to: '/front-page', label: 'Front Page Generator' },
  { to: '/makeup-exam', label: 'Makeup Exam Form' },
];

const TOOL_LINKS = [
  { to: '/chatbot', label: 'StudyMate AI' },
  { to: '/cgpa', label: 'CGPA Calculator' },
  { to: '/compiler', label: 'Online Compiler' },
  { to: '/club-registration', label: 'Club Registration' },
];

const SOCIAL_LINKS = [
  { href: 'https://www.facebook.com', icon: 'fa-facebook-f', label: 'Facebook' },
  { href: 'https://www.twitter.com', icon: 'fa-twitter', label: 'Twitter' },
  { href: 'https://www.instagram.com', icon: 'fa-instagram', label: 'Instagram' },
  { href: 'https://www.linkedin.com', icon: 'fa-linkedin-in', label: 'LinkedIn' },
];

export default function Footer() {
  const [copiedKey, setCopiedKey] = useState('');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copyContact = (key, value, label) => {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedKey(key);
      toast.success(`${label} copied to clipboard`);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 1800);
    });
  };

  return (
    <footer className="print-hide relative z-10 mt-auto bg-gradient-to-br from-slate-900 via-[#0f172a] to-blue-950 text-slate-300">
      <div className="h-[2px] w-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white transition-transform duration-200 group-hover:scale-105">
                <i className="fas fa-graduation-cap text-sm" />
              </span>
              <span className="inline-flex items-center gap-1.5 text-xl font-extrabold tracking-tight text-white">
                <span>
                  Class<span className="text-cyan-400">Mate</span>
                </span>
                <span className="rounded-md bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                  Pro
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              A unified academic companion for Leading University students. Study resources, smart
              tools, clubs, and exam forms in one place.
            </p>

            <div className="mt-5 flex items-center gap-2">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-slate-400 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gradient-to-br hover:from-blue-500 hover:to-cyan-500 hover:text-white"
                >
                  <i className={`fab ${s.icon} text-xs`} />
                </a>
              ))}
            </div>
          </div>

          {/* Academic Links */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Academics
            </h4>
            <ul className="mt-4 space-y-2.5">
              {ACADEMIC_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    href={item.to}
                    className="inline-block text-sm text-slate-400 transition-all duration-150 hover:translate-x-0.5 hover:text-cyan-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tools */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Smart Tools
            </h4>
            <ul className="mt-4 space-y-2.5">
              {TOOL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    href={item.to}
                    className="inline-block text-sm text-slate-400 transition-all duration-150 hover:translate-x-0.5 hover:text-cyan-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Campus & Interactive Contact */}
          <div className="lg:col-span-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Campus &amp; Support
            </h4>
            <div className="mt-4 space-y-2">
              <a
                href="https://maps.app.goo.gl/EuNhvDuMvFdUV18p8"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                <span className="flex items-center gap-3">
                  <i className="fas fa-map-marker-alt w-4 text-center text-cyan-400" />
                  <span>Leading University, Ragibnagar, Sylhet</span>
                </span>
                <i className="fas fa-arrow-up-right-from-square text-[10px] text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
              </a>

              <button
                type="button"
                onClick={() => copyContact('phone', '+880 1700-000000', 'Phone number')}
                className="group flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                <span className="flex items-center gap-3">
                  <i className="fas fa-phone-alt w-4 text-center text-cyan-400" />
                  <span>+880 1700-000000</span>
                </span>
                <span className="text-[11px] font-medium text-slate-400 transition-colors group-hover:text-cyan-300">
                  {copiedKey === 'phone' ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <i className="fas fa-check text-[10px]" /> Copied
                    </span>
                  ) : (
                    <i className="fas fa-copy text-[11px]" />
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => copyContact('email', 'support@classmate.org', 'Email address')}
                className="group flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                <span className="flex items-center gap-3">
                  <i className="fas fa-envelope w-4 text-center text-cyan-400" />
                  <span>support@classmate.org</span>
                </span>
                <span className="text-[11px] font-medium text-slate-400 transition-colors group-hover:text-cyan-300">
                  {copiedKey === 'email' ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <i className="fas fa-check text-[10px]" /> Copied
                    </span>
                  ) : (
                    <i className="fas fa-copy text-[11px]" />
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()}{' '}
            <span className="font-semibold text-white">ClassMate Pro</span>. Built by{' '}
            <span className="font-semibold text-cyan-400">Siratim Mustakim Chowdhury</span>.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            title="Back to top"
            className="group flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-400 hover:to-cyan-400"
          >
            <i className="fas fa-arrow-up text-xs transition-transform duration-200 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
