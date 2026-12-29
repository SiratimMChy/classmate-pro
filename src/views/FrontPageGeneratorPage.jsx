"use client";

import { useRef, useState } from 'react';
import { downloadElementAsPdf } from '../utils/pdfExport';
import PageHero from '../components/PageHero';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const INITIAL_IND = {
  dept: '',
  code: '',
  title: '',
  topic: '',
  teacher: '',
  designation: '',
  faculty: '',
  name: '',
  id: '',
  deptStudent: '',
  batch: '',
  section: '',
  date: '',
};

const INITIAL_GRP = {
  dept: '',
  code: '',
  title: '',
  topic: '',
  teacher: '',
  designation: '',
  faculty: '',
  members: [
    { name: '', id: '', dept: '' },
    { name: '', id: '', dept: '' },
    { name: '', id: '', dept: '' },
  ],
  batch: '',
  section: '',
  date: '',
};

function formatDate(dateStr) {
  if (!dateStr) return '[Submission Date]';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10';

export default function FrontPageGeneratorPage() {
  useDocumentTitle('Front Page Generator — ClassMate');

  const [mode, setMode] = useState('individual');
  const [ind, setInd] = useState(INITIAL_IND);
  const [grp, setGrp] = useState(INITIAL_GRP);
  const [previewData, setPreviewData] = useState({ type: 'empty', data: null });
  const [downloading, setDownloading] = useState(false);
  const previewRef = useRef(null);

  const updateInd = (field, value) => setInd((prev) => ({ ...prev, [field]: value }));
  const updateGrp = (field, value) => setGrp((prev) => ({ ...prev, [field]: value }));
  const updateMember = (idx, field, value) => {
    setGrp((prev) => ({
      ...prev,
      members: prev.members.map((m, i) => (i === idx ? { ...m, [field]: value } : m)),
    }));
  };

  const updateActive = (field, value) =>
    mode === 'individual' ? updateInd(field, value) : updateGrp(field, value);
  const activeForm = mode === 'individual' ? ind : grp;

  const handleReset = () => {
    if (mode === 'individual') {
      setInd(INITIAL_IND);
    } else {
      setGrp(INITIAL_GRP);
    }
    setPreviewData({ type: 'empty', data: null });
  };

  const applyPreview = (type) => {
    const snapshot =
      type === 'individual'
        ? { ...ind }
        : { ...grp, members: grp.members.map((m) => ({ ...m })) };
    setPreviewData({ type, data: snapshot });
    return snapshot;
  };

  const handleDownloadPDF = async (type) => {
    setDownloading(true);
    try {
      const snapshot = applyPreview(type);
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (!previewRef.current) return;

      const fileName =
        type === 'group'
          ? 'Group_Assignment_Front_Page.pdf'
          : `${snapshot.name || 'Student'}_Front_Page.pdf`;
      await downloadElementAsPdf(previewRef.current, fileName, {
        backgroundColor: '#fff',
      });
    } finally {
      setDownloading(false);
    }
  };

  const pv = previewData.data;

  return (
    <>
      <PageHero
        eyebrow="PDF Generator"
        eyebrowIcon="fa-file-alt"
        title="Academic Front Page"
        highlight="Generator"
        subtitle="Create polished individual and group assignment cover pages and export instantly as A4 PDF."
      />

      <main className="relative z-10 mx-auto -mt-12 w-full max-w-5xl flex-1 space-y-8 px-4 pb-20 sm:px-6 lg:px-8">
        {/* Form Card */}
        <div className="print-hide rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-9">
          {/* Header & Mode Switcher */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                <i className={`fas ${mode === 'individual' ? 'fa-file-alt' : 'fa-users'} text-base`} />
              </span>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-zinc-900">
                  {mode === 'individual' ? 'Individual Assignment' : 'Group Assignment'}
                </h2>
                <p className="text-xs text-slate-500">
                  Complete the sections below, update the live preview, and export as A4 PDF.
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-2xl bg-slate-100 p-1">
              {[
                { key: 'individual', label: 'Individual', icon: 'fa-user' },
                { key: 'group', label: 'Group', icon: 'fa-users' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setMode(tab.key)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                    mode === 'individual' && tab.key === 'individual'
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                      : mode === 'group' && tab.key === 'group'
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                        : 'text-slate-600 hover:text-zinc-900'
                  }`}
                >
                  <i className={`fas ${tab.icon} text-[11px]`} />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            {/* Section 1: Course & Assignment */}
            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/60 p-5">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <i className="fas fa-book-open text-xs" />
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Course &amp; Assignment Details
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Department
                  </label>
                  <input
                    type="text"
                    placeholder="Select Department"
                    list="departmentOptionsList"
                    value={activeForm.dept}
                    onChange={(e) => updateActive('dept', e.target.value)}
                    className={`${inputCls} bg-white`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Course Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. CSE-1101"
                    value={activeForm.code}
                    onChange={(e) => updateActive('code', e.target.value)}
                    className={`${inputCls} bg-white`}
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Course Title
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Course Title"
                    value={activeForm.title}
                    onChange={(e) => updateActive('title', e.target.value)}
                    className={`${inputCls} bg-white`}
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Assignment Topic
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Assignment Topic"
                    value={activeForm.topic}
                    onChange={(e) => updateActive('topic', e.target.value)}
                    className={`${inputCls} bg-white`}
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Submitted To */}
            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/60 p-5">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700">
                  <i className="fas fa-chalkboard-user text-xs" />
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Submitted To (Instructor)
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Instructor Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Instructor Name"
                    value={activeForm.teacher}
                    onChange={(e) => updateActive('teacher', e.target.value)}
                    className={`${inputCls} bg-white`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Designation
                  </label>
                  <input
                    type="text"
                    placeholder={mode === 'individual' ? 'e.g. Lecturer' : 'e.g. Assistant Professor'}
                    value={activeForm.designation}
                    onChange={(e) => updateActive('designation', e.target.value)}
                    className={`${inputCls} bg-white`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Faculty / Dept.
                  </label>
                  <input
                    type="text"
                    placeholder="Select Faculty/Department"
                    list="facultyList"
                    value={activeForm.faculty}
                    onChange={(e) => updateActive('faculty', e.target.value)}
                    className={`${inputCls} bg-white`}
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Submitted By */}
            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/60 p-5">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <i className={`fas ${mode === 'individual' ? 'fa-user-graduate' : 'fa-users'} text-xs`} />
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Submitted By ({mode === 'individual' ? 'Student Details' : 'Group Details'})
                </h3>
              </div>

              {mode === 'individual' ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Student Name
                    </label>
                    <input
                      type="text"
                      placeholder="Enter Student Name"
                      value={ind.name}
                      onChange={(e) => updateInd('name', e.target.value)}
                      className={`${inputCls} bg-white`}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Student ID
                    </label>
                    <input
                      type="text"
                      placeholder="Enter Student ID"
                      value={ind.id}
                      onChange={(e) => updateInd('id', e.target.value)}
                      className={`${inputCls} bg-white`}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Student Department
                    </label>
                    <input
                      type="text"
                      placeholder="Select Department"
                      list="facultyList"
                      value={ind.deptStudent}
                      onChange={(e) => updateInd('deptStudent', e.target.value)}
                      className={`${inputCls} bg-white`}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {grp.members.map((member, idx) => (
                    <div
                      key={idx}
                      className="grid items-center gap-3 rounded-xl border border-slate-200/70 bg-white p-3 sm:grid-cols-12"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 sm:col-span-2">
                        Member {idx + 1}
                      </span>
                      <input
                        type="text"
                        placeholder="Full Name"
                        value={member.name}
                        onChange={(e) => updateMember(idx, 'name', e.target.value)}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 sm:col-span-4"
                      />
                      <input
                        type="text"
                        placeholder="Student ID"
                        value={member.id}
                        onChange={(e) => updateMember(idx, 'id', e.target.value)}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 sm:col-span-3"
                      />
                      <input
                        type="text"
                        placeholder="Department"
                        list="facultyList"
                        value={member.dept}
                        onChange={(e) => updateMember(idx, 'dept', e.target.value)}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 sm:col-span-3"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Batch</label>
                  <input
                    type="text"
                    placeholder="e.g. 58th"
                    list="batchList"
                    value={activeForm.batch}
                    onChange={(e) => updateActive('batch', e.target.value)}
                    className={`${inputCls} bg-white`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Section</label>
                  <input
                    type="text"
                    placeholder="e.g. A"
                    list="sectionList"
                    value={activeForm.section}
                    onChange={(e) => updateActive('section', e.target.value)}
                    className={`${inputCls} bg-white`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Submission Date
                  </label>
                  <input
                    type="date"
                    value={activeForm.date}
                    onChange={(e) => updateActive('date', e.target.value)}
                    className={`${inputCls} bg-white`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-zinc-900"
            >
              <i className="fas fa-rotate-left text-[11px]" /> Reset Form
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => applyPreview(mode)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                <i className="fas fa-eye text-xs" /> Update Preview
              </button>
              <button
                type="button"
                disabled={downloading}
                onClick={() => handleDownloadPDF(mode)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:from-blue-400 hover:to-cyan-400 disabled:opacity-70"
              >
                <i className={`fas ${downloading ? 'fa-spinner fa-spin' : 'fa-file-pdf'} text-xs`} />
                {downloading ? 'Generating PDF…' : 'Download PDF'}
              </button>
            </div>
          </div>
        </div>

        {/* Datalists */}
        <datalist id="facultyList">
          <option value="Dept. of CSE" />
          <option value="Dept. of EEE" />
          <option value="Dept. of Civil Engineering" />
          <option value="Dept. of BBA" />
          <option value="Dept. of English" />
          <option value="Dept. of Architecture" />
          <option value="Dept. of Law" />
          <option value="Dept. of THM" />
          <option value="Dept. of Islamic Studies" />
          <option value="Dept. of Public Health" />
        </datalist>
        <datalist id="departmentOptionsList">
          <option value="Department of Computer Science & Engineering" />
          <option value="Department of Electrical & Electronic Engineering" />
          <option value="Department of Civil Engineering" />
          <option value="Department of Business Administration" />
          <option value="Department of English" />
          <option value="Department of Architecture" />
          <option value="Department of Law" />
          <option value="Department of Tourism & Hospitality Management" />
          <option value="Department of Islamic Studies" />
          <option value="Department of Public Health" />
        </datalist>
        <datalist id="sectionList">
          {['A', 'B', 'C', 'D', 'E', 'A+B', 'B+C', 'C+D'].map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
        <datalist id="batchList">
          {['55th', '56th', '57th', '58th', '59th', '60th', '61st'].map((b) => (
            <option key={b} value={b} />
          ))}
        </datalist>

        {/* Formal A4 Cover Page Preview */}
        <div
          ref={previewRef}
          className="print-sheet mx-auto max-w-[794px] rounded-2xl border border-slate-300 bg-white p-10 text-zinc-900 shadow-2xs sm:p-14"
        >
          <div className="flex min-h-[900px] flex-col items-center justify-between border-2 border-zinc-900 p-8 text-center sm:p-12">
            <div className="w-full space-y-5">
              <img
                src="/images/leadingLogo.png"
                alt="Leading University Logo"
                className="mx-auto h-36 w-auto object-contain"
              />
              <h2 className="font-serif text-2xl font-bold uppercase tracking-wide text-zinc-900 sm:text-3xl">
                {pv?.dept || '[Department]'}
              </h2>
              <div className="mx-auto h-0.5 w-24 bg-zinc-900" />
              <div className="space-y-1.5 font-serif text-lg">
                <p>
                  <strong>Course Code:</strong> {pv?.code || '[Course Code]'}
                </p>
                <p>
                  <strong>Course Title:</strong> {pv?.title || '[Course Title]'}
                </p>
              </div>
              <div className="pt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Assignment Topic
                </p>
                <h3 className="mt-2 font-serif text-xl font-bold text-zinc-900 sm:text-2xl">
                  {pv?.topic || '[Assignment Topic]'}
                </h3>
              </div>
            </div>

            <div className="mt-10 grid w-full gap-8 border-t border-slate-300 pt-8 text-left font-serif text-base sm:grid-cols-2">
              <div className="space-y-1.5">
                <h4 className="inline-block border-b-2 border-zinc-900 pb-1 text-lg font-bold">
                  Submitted To:
                </h4>
                <p className="pt-2">
                  <strong>Instructor:</strong> {pv?.teacher || '[Instructor Name]'}
                </p>
                <p>
                  <strong>Designation:</strong> {pv?.designation || '[Designation]'}
                </p>
                <p>
                  <strong>Department:</strong> {pv?.faculty || '[Faculty]'}
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="inline-block border-b-2 border-zinc-900 pb-1 text-lg font-bold">
                  {previewData.type === 'group' ? 'Submitted By (Group):' : 'Submitted By:'}
                </h4>
                {previewData.type === 'individual' && pv ? (
                  <div className="space-y-1 pt-2">
                    <p>
                      <strong>Name:</strong> {pv.name || '[Name]'}
                    </p>
                    <p>
                      <strong>ID:</strong> {pv.id || '[ID]'}
                    </p>
                    <p>
                      <strong>Department:</strong> {pv.deptStudent || '[Department]'}
                    </p>
                    <p>
                      <strong>Batch:</strong> {pv.batch || '[Batch]'} |{' '}
                      <strong>Section:</strong> {pv.section || '[Section]'}
                    </p>
                  </div>
                ) : previewData.type === 'group' && pv ? (
                  <div className="space-y-2 pt-2 text-sm">
                    {pv.members.map((m, idx) => (
                      <div key={idx} className="rounded border border-slate-200 p-2">
                        <p>
                          <strong>Name:</strong> {m.name || '[Name]'}
                        </p>
                        <p>
                          <strong>ID:</strong> {m.id || '[ID]'} · {m.dept || '[Dept.]'}
                        </p>
                      </div>
                    ))}
                    <p className="pt-1 text-base">
                      <strong>Batch:</strong> {pv.batch || '[Batch]'} |{' '}
                      <strong>Section:</strong> {pv.section || '[Section]'}
                    </p>
                  </div>
                ) : (
                  <p className="pt-2 text-sm italic text-slate-400">
                    Click &ldquo;Update Preview&rdquo; to populate details.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-10 w-full border-t border-slate-300 pt-5 font-serif text-base">
              <p>
                <strong>Submission Date:</strong> {formatDate(pv?.date)}
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
