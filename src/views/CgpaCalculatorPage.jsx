"use client";

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { confirmDelete, sweetToast } from '../utils/alerts';
import PageHero from '../components/PageHero';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const STORAGE_KEY = 'classmate-cgpa-courses-v1';

const GRADES = [
  ['4.00', 'A+', 'bg-emerald-50 text-emerald-700'],
  ['3.75', 'A', 'bg-emerald-50 text-emerald-700'],
  ['3.50', 'A-', 'bg-teal-50 text-teal-700'],
  ['3.25', 'B+', 'bg-blue-50 text-blue-700'],
  ['3.00', 'B', 'bg-blue-50 text-blue-700'],
  ['2.75', 'B-', 'bg-cyan-50 text-cyan-700'],
  ['2.50', 'C+', 'bg-amber-50 text-amber-700'],
  ['2.25', 'C', 'bg-amber-50 text-amber-700'],
  ['2.00', 'D', 'bg-slate-100 text-slate-700'],
  ['0.00', 'F', 'bg-rose-50 text-rose-700'],
];

const GRADE_BY_VAL = Object.fromEntries(GRADES.map(([v, l, c]) => [v, { l, c }]));
const getStanding = (g) => (g >= 3.75 ? 'A+' : g >= 3.5 ? 'A' : g >= 3.25 ? 'B+' : g >= 3.0 ? 'B' : g >= 2.5 ? 'C' : g >= 2.0 ? 'D' : 'F');
const getRingColor = (g) => (g >= 3.5 ? '#10b981' : g >= 3.0 ? '#3b82f6' : g >= 2.5 ? '#06b6d4' : g >= 2.0 ? '#f59e0b' : '#f43f5e');

export default function CgpaCalculatorPage() {
  useDocumentTitle('CGPA Calculator - ClassMate Pro');

  const [courses, setCourses] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [code, setCode] = useState('');
  const [credits, setCredits] = useState('3');
  const [grade, setGrade] = useState('4.00');
  const codeRef = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) setCourses(saved);
    } catch {
      // ignore invalid storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
    } catch {
      // ignore quota errors
    }
  }, [courses, hydrated]);

  const totalPoints = courses.reduce((s, c) => s + c.credits * c.grade, 0);
  const totalCredits = courses.reduce((s, c) => s + c.credits, 0);
  const gpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
  const circ = 2 * Math.PI * 52;
  const offset = circ - (gpa / 4) * circ;

  const handleAdd = (e) => {
    e.preventDefault();
    const cCode = code.trim().toUpperCase();
    const cCred = parseFloat(credits);
    const cGrade = parseFloat(grade);
    if (!cCode || Number.isNaN(cCred) || Number.isNaN(cGrade)) return toast.error('Please enter a course code.');
    if (cCred <= 0 || cCred > 6) return toast.error('Credits must be between 0.5 and 6.');

    setCourses((prev) => [...prev, { code: cCode, credits: cCred, grade: cGrade }]);
    toast.success(`Added ${cCode}`);
    setCode('');
    codeRef.current?.focus();
  };

  const updateRowGrade = (idx, nextGrade) => {
    setCourses((prev) => prev.map((c, i) => (i === idx ? { ...c, grade: parseFloat(nextGrade) } : c)));
  };

  const handleRemove = (idx) => {
    const removed = courses[idx];
    setCourses((prev) => prev.filter((_, i) => i !== idx));
    sweetToast(`Removed ${removed?.code || 'course'}.`, 'info');
  };

  const handleClear = async () => {
    if (!courses.length) return;
    const ok = await confirmDelete({ title: 'Clear all courses?', text: 'Remove every course from the calculator?', confirmButtonText: 'Clear all' });
    if (ok) {
      setCourses([]);
      localStorage.removeItem(STORAGE_KEY);
      sweetToast('All courses removed.', 'success');
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Academic Planner"
        eyebrowIcon="fa-calculator"
        title="CGPA"
        highlight="Calculator"
        subtitle="Tap credits and grades to add courses, or tweak grades inline to simulate your target GPA."
      />

      <main className="relative z-10 mx-auto -mt-12 w-full max-w-6xl flex-1 space-y-6 px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Obsidian Live GPA Ring */}
          <div className="relative flex flex-col items-center justify-between overflow-hidden rounded-3xl bg-obsidian-950 p-7 text-white lg:col-span-5">
            <div className="pointer-events-none absolute -top-16 right-0 h-44 w-44 rounded-full bg-blue-600/20 blur-3xl" />
            <div className="relative flex w-full items-center justify-between text-xs">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-semibold text-cyan-300">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                Live GPA
              </span>
              <span className="text-slate-400">{totalCredits ? `${totalCredits} Credits` : 'Ready'}</span>
            </div>

            <div className="relative my-6 flex h-44 w-44 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#27272a" strokeWidth="9" />
                <circle
                  cx="60" cy="60" r="52" fill="none" stroke={getRingColor(gpa)} strokeWidth="9"
                  strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute text-center">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">GPA</p>
                <p className="text-4xl font-black tracking-tight">{gpa.toFixed(2)}</p>
                <p className="text-[11px] text-slate-400">out of 4.00</p>
              </div>
            </div>

            <div className="relative grid w-full grid-cols-3 gap-2.5 text-center">
              {[
                ['Courses', courses.length, 'text-white'],
                ['Points', totalPoints.toFixed(1), 'text-white'],
                ['Standing', totalCredits ? getStanding(gpa) : '-', 'text-cyan-300'],
              ].map(([label, val, cls]) => (
                <div key={label} className="rounded-2xl bg-white/5 py-3">
                  <p className={`text-lg font-extrabold ${cls}`}>{val}</p>
                  <p className="text-[11px] text-slate-400">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Course Composer */}
          <form onSubmit={handleAdd} className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-7 lg:col-span-7">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                  <i className="fas fa-sliders text-sm" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-zinc-900">Quick Course Entry</h2>
                  <p className="text-xs text-slate-500">Pick credits &amp; grade with one tap.</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-12">
                <div className="sm:col-span-7">
                  <label htmlFor="course-code" className="mb-1.5 block text-xs font-semibold text-slate-700">Course Code</label>
                  <input
                    ref={codeRef} id="course-code" type="text" placeholder="e.g. CSE-2101" value={code}
                    onChange={(e) => setCode(e.target.value)} required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label htmlFor="course-credits" className="mb-1.5 block text-xs font-semibold text-slate-700">Credits</label>
                  <div className="flex items-center gap-1.5">
                    {['1.5', '2', '3', '4'].map((q) => (
                      <button
                        key={q} type="button" onClick={() => setCredits(q)}
                        className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition-all ${
                          credits === q ? 'bg-obsidian-950 text-white' : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">Select Grade</label>
                <div className="grid grid-cols-5 gap-2">
                  {GRADES.map(([val, letter]) => (
                    <button
                      key={val} type="button" onClick={() => setGrade(val)}
                      className={`rounded-xl border py-2 text-center transition-all ${
                        grade === val
                          ? 'border-transparent bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                          : 'border-slate-200/80 bg-slate-50/60 text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                      }`}
                    >
                      <span className="block text-xs font-extrabold">{letter}</span>
                      <span className={`block text-[10px] ${grade === val ? 'text-blue-50' : 'text-slate-400'}`}>{val}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:from-blue-400 hover:to-cyan-400"
            >
              <i className="fas fa-plus text-xs" /> Add Course ({GRADE_BY_VAL[grade]?.l} · {credits} cr)
            </button>
          </form>
        </div>

        {/* Interactive Course Breakdown Table */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <i className="fas fa-table-list text-blue-600" />
              <h2 className="text-base font-bold text-zinc-900">Course Breakdown</h2>
              <span className="text-xs text-slate-400">(click any grade to simulate changes)</span>
            </div>
            <button
              type="button" onClick={handleClear} disabled={!courses.length}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40"
            >
              <i className="fas fa-trash text-[11px]" /> Clear All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">#</th>
                  <th className="px-6 py-3">Course</th>
                  <th className="px-6 py-3">Credits</th>
                  <th className="px-6 py-3">Grade (Interactive)</th>
                  <th className="px-6 py-3">Points</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                      No courses added yet. Pick a grade and add your first course above.
                    </td>
                  </tr>
                ) : (
                  courses.map((c, i) => {
                    const meta = GRADE_BY_VAL[c.grade.toFixed(2)] || { l: String(c.grade), c: 'bg-slate-100 text-slate-700' };
                    return (
                      <tr key={`${c.code}-${i}`} className="hover:bg-slate-50/70">
                        <td className="px-6 py-3 font-mono text-xs text-slate-400">{i + 1}</td>
                        <td className="px-6 py-3 font-semibold text-zinc-900">{c.code}</td>
                        <td className="px-6 py-3 text-slate-600">{c.credits}</td>
                        <td className="px-6 py-3">
                          <select
                            value={c.grade.toFixed(2)}
                            onChange={(e) => updateRowGrade(i, e.target.value)}
                            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold outline-none ${meta.c}`}
                          >
                            {GRADES.map(([val, letter]) => (
                              <option key={val} value={val}>{letter} ({val})</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-6 py-3 font-mono text-slate-700">{(c.credits * c.grade).toFixed(2)}</td>
                        <td className="px-6 py-3 text-right">
                          <button type="button" onClick={() => handleRemove(i)} className="rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50">
                            <i className="fas fa-trash text-[11px]" /> Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  );
}
