"use client";

import { useEffect, useMemo, useState } from 'react';
import { getResources } from '@/actions/server/resources';
import PageHero from '../components/PageHero';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const TYPE_META = {
  pdf: {
    icon: 'fa-file-pdf',
    badge: 'bg-rose-50 text-rose-700 ring-rose-200',
    iconBg: 'bg-rose-50 text-rose-600 ring-rose-100',
  },
  video: {
    icon: 'fa-play-circle',
    badge: 'bg-blue-50 text-blue-700 ring-blue-200',
    iconBg: 'bg-blue-50 text-blue-600 ring-blue-100',
  },
  link: {
    icon: 'fa-link',
    badge: 'bg-amber-50 text-amber-700 ring-amber-200',
    iconBg: 'bg-amber-50 text-amber-600 ring-amber-100',
  },
  other: {
    icon: 'fa-file',
    badge: 'bg-slate-100 text-slate-700 ring-slate-200',
    iconBg: 'bg-slate-100 text-slate-600 ring-slate-200',
  },
};

export default function StudyMaterialsPage() {
  useDocumentTitle('Study Materials - ClassMate');

  const [allResources, setAllResources] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(search.trim().toLowerCase()), 180);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getResources({ approvedOnly: true });
        if (!active) return;
        const arr = (res?.data || []).map((r) => ({ id: r.id, data: r }));
        setAllResources(arr);
      } catch (err) {
        console.error('Failed to load study materials:', err);
      } finally {
        if (active) setLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return allResources.filter(({ data: d }) => {
      if (typeFilter !== 'all' && (d.type || 'other') !== typeFilter) return false;
      if (!debouncedQuery) return true;
      return [d.title, d.description, d.type, d.fileName, d.link].some((f) =>
        (f || '').toString().toLowerCase().includes(debouncedQuery)
      );
    });
  }, [allResources, debouncedQuery, typeFilter]);

  const metaText = !loaded
    ? 'Loading resources…'
    : filtered.length === 0
      ? 'No matching resources.'
      : `Showing ${filtered.length} of ${allResources.length} resource${allResources.length !== 1 ? 's' : ''}`;

  return (
    <>
      <PageHero
        eyebrow="Curated Library"
        eyebrowIcon="fa-layer-group"
        title="Study"
        highlight="Materials"
        subtitle="Browse approved PDF notes, lecture videos, and helpful links for your courses."
      />

      <main className="relative z-10 mx-auto -mt-12 w-full max-w-7xl flex-1 px-4 pb-20 sm:px-6 lg:px-8">
        {/* Search & Type Filter Bar */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex flex-1 items-center">
              <i className="fas fa-search pointer-events-none absolute left-4 text-sm text-slate-400" />
              <input
                type="search"
                placeholder="Search by title, type, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-2.5 pl-11 pr-11 text-sm text-zinc-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearch('');
                    setDebouncedQuery('');
                  }}
                  className="absolute right-3 flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <i className="fas fa-times text-xs" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-slate-100 p-1">
              {[
                { key: 'all', label: 'All' },
                { key: 'pdf', label: 'PDF' },
                { key: 'video', label: 'Video' },
                { key: 'link', label: 'Link' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTypeFilter(t.key)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    typeFilter === t.key
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                      : 'text-slate-600 hover:text-zinc-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2.5 px-1 text-xs font-medium text-slate-500">{metaText}</p>
        </div>

        {/* Grid */}
        <div className="mt-8">
          {!loaded ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
              <p className="mt-3 text-sm text-slate-500">Loading study materials…</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center">
              <i className="fas fa-folder-open text-4xl text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-500">No resources found.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map(({ id, data: r }) => {
                const t = r.type || 'other';
                const meta = TYPE_META[t] || TYPE_META.other;
                const url = r.fileURL || r.link || '';
                return (
                  <div
                    key={id}
                    className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-blue-300"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${meta.iconBg}`}
                      >
                        <i className={`fas ${meta.icon} text-lg`} />
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${meta.badge}`}
                      >
                        {t}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-bold text-zinc-900">
                      {r.title || 'Untitled'}
                    </h3>

                    {r.fileName && (
                      <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
                        {r.fileName}
                      </p>
                    )}

                    {r.description && (
                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                        {r.description}
                      </p>
                    )}

                    {url && (
                      <div className="mt-5 pt-3">
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-obsidian-950 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-500"
                        >
                          <i
                            className={`fas ${
                              r.fileURL ? 'fa-download' : 'fa-external-link-alt'
                            } text-[11px]`}
                          />
                          {r.fileURL ? 'Open File' : 'Open Link'}
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
