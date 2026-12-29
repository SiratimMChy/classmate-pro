"use client";

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { approveQuestion, deleteQuestion, getPendingQuestions } from '@/actions/server/questions';
import { useAuth } from '../context/AuthContext';
import { confirmDelete, confirmUpdate, sweetToast } from '../utils/alerts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function AdminApprovePage() {
  useDocumentTitle('Question Approvals - ClassMate Admin');

  const { currentUser, isAdmin } = useAuth();
  const [items, setItems] = useState(null);
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadPending = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await getPendingQuestions();
      const map = {};
      (res?.data || []).forEach((q) => {
        map[q.id] = q;
      });
      setItems(map);
    } catch (err) {
      console.error('Failed to load pending questions:', err);
      setItems({});
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  const pendingEntries = items
    ? Object.entries(items).filter(([, v]) => !v || v.approved !== true)
    : null;

  const actorUid = currentUser?.email || (isAdmin ? 'localAdmin' : null);

  const handleApprove = async (id) => {
    if (!actorUid) return toast.error('Not signed in.');
    const confirmed = await confirmUpdate({
      title: 'Approve this question?',
      text: 'This question will become visible to all students in the Question Bank.',
      confirmButtonText: 'Yes, approve',
    });
    if (!confirmed) return;
    try {
      const res = await approveQuestion(id);
      if (!res?.success) {
        sweetToast(res?.message || 'Failed to approve question.', 'error');
        return;
      }
      sweetToast('Question approved successfully.', 'success');
      await loadPending();
    } catch (err) {
      console.error(err);
      sweetToast('Failed to approve question.', 'error');
    }
  };

  const handleReject = async (id) => {
    if (!actorUid) return toast.error('Not signed in.');
    const confirmed = await confirmDelete({
      title: 'Reject & delete question?',
      text: 'This will permanently remove the submission from the database.',
      confirmButtonText: 'Yes, reject',
    });
    if (!confirmed) return;
    try {
      const res = await deleteQuestion(id);
      if (!res?.success) {
        sweetToast(res?.message || 'Failed to reject question.', 'error');
        return;
      }
      sweetToast('Question rejected and deleted.', 'success');
      await loadPending();
    } catch (err) {
      console.error(err);
      sweetToast('Failed to reject question.', 'error');
    }
  };

  const pendingDepts = pendingEntries
    ? ['all', ...Array.from(new Set(pendingEntries.map(([, d]) => d?.department).filter(Boolean)))]
    : ['all'];

  const filteredEntries = pendingEntries
    ? pendingEntries.filter(([, data]) => {
        if (deptFilter !== 'all' && data?.department !== deptFilter) return false;
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return [data?.courseCode, data?.courseTitle, data?.department, data?.email].some((v) =>
          (v || '').toLowerCase().includes(q)
        );
      })
    : null;

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (!filteredEntries) return;
    const allIds = filteredEntries.map(([id]) => id);
    const everySelected = allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));
    setSelectedIds(everySelected ? [] : allIds);
  };

  const handleBulkApprove = async () => {
    if (selectedIds.length === 0) return;
    const ok = await confirmUpdate({
      title: `Approve ${selectedIds.length} selected question(s)?`,
      text: 'Selected questions will be published immediately to the Question Bank.',
      confirmButtonText: 'Approve All Selected',
    });
    if (!ok) return;
    await Promise.all(selectedIds.map((id) => approveQuestion(id)));
    sweetToast(`Approved ${selectedIds.length} question(s).`, 'success');
    setSelectedIds([]);
    await loadPending();
  };

  return (
      <div className="space-y-6">
        {/* Obsidian Header Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-obsidian-950 p-6 text-white sm:p-7">
          <div className="pointer-events-none absolute -top-16 right-0 h-44 w-44 rounded-full bg-blue-600/20 blur-3xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-cyan-300">
                <i className="fas fa-clipboard-check text-[10px]" />
                Moderation Queue
              </span>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white">
                Pending Questions
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Review student-submitted exam papers before publishing to the Question Bank.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white">
                {pendingEntries ? `${pendingEntries.length} Pending` : 'Loading...'}
              </span>
              <button
                type="button"
                onClick={loadPending}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                <i className={`fas fa-rotate ${refreshing ? 'fa-spin' : ''} text-[11px]`} />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Filter & Bulk Action Bar */}
        <div className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex flex-1 items-center">
              <i className="fas fa-search pointer-events-none absolute left-4 text-xs text-slate-400" />
              <input
                type="search"
                placeholder="Filter pending queue by course code, title, department, or email..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            {filteredEntries && filteredEntries.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700"
                >
                  <i className="fas fa-check-double text-[11px]" />
                  {filteredEntries.every(([id]) => selectedIds.includes(id)) ? 'Unselect All' : 'Select All'}
                </button>
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleBulkApprove}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-2.5 text-xs font-semibold text-white hover:from-blue-400 hover:to-cyan-400"
                  >
                    <i className="fas fa-check text-[11px]" />
                    Approve ({selectedIds.length})
                  </button>
                )}
              </div>
            )}
          </div>

          {pendingDepts.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {pendingDepts.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setDeptFilter(dept)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                    deptFilter === dept
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                  }`}
                >
                  {dept === 'all' ? 'All Departments' : dept}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          {!filteredEntries ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
              <p className="mt-3 text-sm text-slate-500">Loading pending questions...</p>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <i className="fas fa-check-circle text-2xl" />
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-700">
                {pendingEntries?.length === 0
                  ? 'All caught up - no pending questions.'
                  : 'No pending questions match your search.'}
              </p>
            </div>
          ) : (
            filteredEntries.map(([id, data]) => (
              <div
                key={id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border bg-white p-6 transition-all lg:flex-row lg:items-center ${
                  selectedIds.includes(id)
                    ? 'border-blue-500 bg-blue-50/20'
                    : 'border-slate-200/80 hover:border-blue-300'
                }`}
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(id)}
                    onChange={() => toggleSelect(id)}
                    className="mt-1 h-4 w-4 cursor-pointer rounded accent-blue-600"
                  />
                  <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-blue-50 px-2.5 py-0.5 font-mono text-xs font-bold text-blue-700">
                      {data?.courseCode || '-'}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      <i className="fas fa-hourglass-half text-[9px]" /> Pending
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-zinc-900">
                    {data?.courseTitle || 'Untitled'}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
                    <span>
                      <i className="fas fa-university mr-1.5 text-slate-400" />
                      {data?.department || '-'}
                    </span>
                    <span>
                      <i className="fas fa-layer-group mr-1.5 text-slate-400" />
                      {data?.semester || '-'} {data?.year || ''}
                    </span>
                    <span>
                      <i className="fas fa-user mr-1.5 text-slate-400" />
                      {data?.email || data?.uid || 'unknown'}
                    </span>
                    <span>
                      <i className="fas fa-clock mr-1.5 text-slate-400" />
                      {data?.timestamp ? new Date(data.timestamp).toLocaleString() : '-'}
                    </span>
                  </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {data?.fileURL && (
                    <a
                      href={data.fileURL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <i className="fas fa-file-pdf text-blue-600" /> View PDF
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleApprove(id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-2 text-xs font-semibold text-white transition-all hover:from-blue-400 hover:to-cyan-400"
                  >
                    <i className="fas fa-check" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReject(id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-rose-600 transition-colors hover:border-rose-200 hover:bg-rose-50"
                  >
                    <i className="fas fa-times" /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
  );
}
