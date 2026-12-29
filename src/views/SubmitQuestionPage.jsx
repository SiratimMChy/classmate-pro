"use client";

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { submitQuestion } from '@/actions/server/questions';
import { useAuth } from '../context/AuthContext';
import { uploadToCloudinary } from '../utils/cloudinary';
import PageHero from '../components/PageHero';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const BI_SEMESTER_DEPTS = new Set(['LAW', 'CE', 'ARCH', 'ENG', 'BANGLA', 'ISLAMIC']);

const INITIAL_FORM = {
  courseCode: '',
  courseTitle: '',
  department: '',
  semester: '',
  year: '',
};

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10';

export default function SubmitQuestionPage() {
  useDocumentTitle('Submit Question - ClassMate Pro');

  const { isAuthenticated, isAdmin } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM);
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const isBiSemester = BI_SEMESTER_DEPTS.has(form.department);
  const semesterOptions = isBiSemester ? ['Spring', 'Fall'] : ['Spring', 'Summer', 'Fall'];

  const handleDepartmentChange = (dept) => {
    setForm((prev) => ({
      ...prev,
      department: dept,
      semester: BI_SEMESTER_DEPTS.has(dept) && prev.semester === 'Summer' ? '' : prev.semester,
    }));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped && (dropped.type === 'application/pdf' || dropped.name.toLowerCase().endsWith('.pdf'))) {
      setFile(dropped);
    } else if (dropped) {
      toast.error('Only PDF files are allowed.');
    }
  };

  const clearSelectedFile = (e) => {
    e.stopPropagation();
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated && !isAdmin) {
      toast.error('Please log in to submit a question.');
      return;
    }

    if (!form.semester) {
      toast.error('Please select a semester.');
      return;
    }

    if (!form.year) {
      toast.error('Please select an exam year.');
      return;
    }

    if (!file) {
      toast.error('Please select a PDF file to upload.');
      return;
    }

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Only PDF files are allowed.');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSubmitting(true);
    try {
      const uploadResult = await uploadToCloudinary(file, 'questions');
      const result = await submitQuestion({
        courseCode: form.courseCode.trim(),
        courseTitle: form.courseTitle.trim(),
        department: form.department,
        semester: form.semester,
        year: form.year,
        fileName: file.name,
        fileType: file.type,
        fileURL: uploadResult.secure_url,
      });

      if (!result?.success) {
        toast.error(result?.message || 'Error saving your question.');
        return;
      }

      toast.success(
        isAdmin
          ? 'Question published directly!'
          : 'Question submitted! Awaiting admin approval.'
      );
      setForm(INITIAL_FORM);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error('Upload or save failed:', error);
      toast.error('Error uploading your question. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Contribute to the Bank"
        eyebrowIcon="fa-upload"
        title="Submit Your"
        highlight="Question"
        subtitle="Help fellow students by sharing past exam papers. Submissions are reviewed before publishing."
      />

      <main className="relative z-10 mx-auto -mt-12 w-full max-w-3xl flex-1 px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                <i className="fas fa-file-arrow-up text-base" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-zinc-900">
                  Question Details
                </h2>
                <p className="text-xs text-slate-500">
                  Fill in the course metadata and attach a clear PDF scan.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700">
              <i className="fas fa-shield-check text-[10px]" />
              {isAdmin ? 'Instant Publish (Admin)' : 'Admin Reviewed'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="course-code" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Course Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="course-code"
                  placeholder="e.g. CSE-1111"
                  value={form.courseCode}
                  onChange={(e) => setForm((prev) => ({ ...prev, courseCode: e.target.value }))}
                  required
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="course-title" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Course Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="course-title"
                  placeholder="e.g. Introduction to Computing"
                  value={form.courseTitle}
                  onChange={(e) => setForm((prev) => ({ ...prev, courseTitle: e.target.value }))}
                  required
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="department" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Department <span className="text-rose-500">*</span>
                </label>
                <select
                  id="department"
                  value={form.department}
                  onChange={(e) => handleDepartmentChange(e.target.value)}
                  required
                  className={inputCls}
                >
                  <option value="">Select Department</option>
                  <option value="CSE">Computer Science (CSE)</option>
                  <option value="EEE">Electrical Engineering (EEE)</option>
                  <option value="BBA">Business Administration (BBA)</option>
                  <option value="CE">Civil Engineering (CE)</option>
                  <option value="ARCH">Architecture (ARCH)</option>
                  <option value="LAW">Law (LAW)</option>
                  <option value="ENG">English (ENG)</option>
                  <option value="BANGLA">Bangla</option>
                  <option value="ISLAMIC">Islamic Studies</option>
                  <option value="THM">Tourism &amp; Hospitality (THM)</option>
                  <option value="PH">Public Health (PH)</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Semester <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  {semesterOptions.map((sem) => (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, semester: sem }))}
                      className={`flex-1 rounded-xl border py-2.5 text-xs font-semibold transition-all ${
                        form.semester === sem
                          ? 'border-transparent bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                          : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-blue-300 hover:text-blue-700'
                      }`}
                    >
                      {sem}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Exam Year <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {['2022', '2023', '2024', '2025', '2026', '2027'].map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, year: yr }))}
                      className={`rounded-xl border py-2 text-xs font-semibold transition-all ${
                        form.year === yr
                          ? 'border-transparent bg-obsidian-950 text-white'
                          : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-blue-300 hover:text-blue-700'
                      }`}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Upload PDF File <span className="text-rose-500">*</span>
              </label>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all ${
                  dragOver
                    ? 'border-blue-500 bg-blue-50/70'
                    : 'border-slate-200 bg-slate-50/70 hover:border-blue-400 hover:bg-blue-50/30'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  required={!file}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                  <i className="fas fa-cloud-arrow-up text-lg" />
                </span>
                <p className="mt-3 text-sm text-slate-600">
                  <strong className="font-semibold text-blue-600">Click to upload</strong> or drag
                  and drop PDF
                </p>
                <p className="mt-1 text-xs text-slate-400">Clear scanned question papers only</p>
                {file && (
                  <div className="relative z-10 mt-4 inline-flex items-center gap-2.5 rounded-full border border-blue-200 bg-white px-4 py-1.5 text-xs font-semibold text-blue-700">
                    <i className="fas fa-file-pdf text-blue-600" />
                    <span className="max-w-[200px] truncate">{file.name}</span>
                    <span className="text-[10px] text-slate-400">
                      ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                    {/* Live Card Preview */}
            {(form.courseCode || form.courseTitle || form.department) && (
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Live Question Bank Card Preview
                </p>
                <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-700">
                        {form.courseCode || 'COURSE-CODE'}
                      </span>
                      {form.department && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          {form.department}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 truncate text-sm font-bold text-zinc-900">
                      {form.courseTitle || 'Course Title'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {form.semester || 'Semester'} {form.year || 'Year'}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-obsidian-950 px-3.5 py-2 text-xs font-semibold text-white">
                    <i className="fas fa-file-pdf text-cyan-300" /> PDF
                  </span>
                </div>
              </div>
            )}

            <button
                      type="button"
                      onClick={clearSelectedFile}
                      title="Remove file"
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <i className="fas fa-times text-[9px]" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Live Card Preview */}
            {(form.courseCode || form.courseTitle || form.department) && (
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Live Question Bank Card Preview
                </p>
                <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-700">
                        {form.courseCode || 'COURSE-CODE'}
                      </span>
                      {form.department && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          {form.department}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 truncate text-sm font-bold text-zinc-900">
                      {form.courseTitle || 'Course Title'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {form.semester || 'Semester'} {form.year || 'Year'}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-obsidian-950 px-3.5 py-2 text-xs font-semibold text-white">
                    <i className="fas fa-file-pdf text-cyan-300" /> PDF
                  </span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:from-blue-400 hover:to-cyan-400 disabled:opacity-70"
            >
              <i className={`fas ${submitting ? 'fa-spinner fa-spin' : 'fa-paper-plane'} text-xs`} />
              <span>{submitting ? 'Uploading & Submitting…' : 'Submit Question'}</span>
            </button>
          </form>
        </div>
      </main>
    </>
  );
}
