"use client";

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { getResources } from '@/actions/server/resources';
import PageHero from '../components/PageHero';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const TYPE_META = {
  pdf: {
    icon: 'fa-file-pdf',
    badge: 'bg-blue-50 text-blue-700',
    iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-500 text-white',
  },
  video: {
    icon: 'fa-play-circle',
    badge: 'bg-cyan-50 text-cyan-700',
    iconBg: 'bg-cyan-50 text-cyan-600',
  },
  link: {
    icon: 'fa-link',
    badge: 'bg-slate-100 text-slate-700',
    iconBg: 'bg-slate-100 text-slate-700',
  },
  other: {
    icon: 'fa-file',
    badge: 'bg-slate-100 text-slate-700',
    iconBg: 'bg-slate-100 text-slate-600',
  },
};

export default function StudyMaterialsPage() {
  useDocumentTitle('Study Materials - ClassMate');

  const [allResources, setAllResources] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [sortAsc, setSortAsc] = useState(true);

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

  const typeCounts = useMemo(() => {
    const counts = { all: allResources.length, pdf: 0, video: 0, link: 0 };
    allResources.forEach(({ data }) => {
      const t = data?.type || 'other';
      if (counts[t] !== undefined) counts[t]++;
    });
    return counts;
  }, [allResources]);

  const handleCopyLink = (url) => {
    if (!url) return;
    navigator.clipboard.writeText(url).then(() => toast.success('Resource link copied!'));
  };

  const filtered = useMemo(() => {
    const list = allResources.filter(({ data: d }) => {
      if (typeFilter !== 'all' && (d.type || 'other') !== typeFilter) return false;
      if (!debouncedQuery) return true;
      return [d.title, d.description, d.type, d.fileName, d.link].some((f) =>
        (f || '').toString().toLowerCase().includes(debouncedQuery)
      );
    });
    return sortAsc ? list : [...list].reverse();
  }, [allResources, debouncedQuery, typeFilter, sortAsc]);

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
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    typeFilter === t.key
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                      : 'text-slate-600 hover:text-zinc-900'
                  }`}
                >
                  <span>{t.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      typeFilter === t.key ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                    }`}
                  >
                    {typeCounts[t.key]}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-xs font-medium text-slate-500">{metaText}</p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSortAsc((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-blue-300 hover:text-blue-700"
              >
                <i className={`fas ${sortAsc ? 'fa-arrow-down-a-z' : 'fa-arrow-up-z-a'} text-[11px]`} />
                {sortAsc ? 'A-Z' : 'Z-A'}
              </button>
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
                {[
                  { key: 'grid', icon: 'fa-grip' },
                  { key: 'list', icon: 'fa-list' },
                ].map((v) => (
                  <button
                    key={v.key}
                    type="button"
                    onClick={() => setViewMode(v.key)}
                    title={`${v.key} view`}
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs transition-colors ${
                      viewMode === v.key
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                        : 'text-slate-400 hover:text-zinc-900'
                    }`}
                  >
                    <i className={`fas ${v.icon}`} />
                  </button>
                ))}
              </div>
            </div>
          </div>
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
            <div className={viewMode === 'grid' ? 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-3'}>
              {filtered.map(({ id, data: r }) => {
                const t = r.type || 'other';
                const meta = TYPE_META[t] || TYPE_META.other;
                const url = r.fileURL || r.link || '';
                if (viewMode === 'list') {
                  return (
                    <div
                      key={id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 transition-all hover:border-blue-300 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.iconBg}`}>
                          <i className={`fas ${meta.icon}`} />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate text-sm font-bold text-zinc-900">{r.title || 'Untitled'}</h3>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${meta.badge}`}>{t}</span>
                          </div>
                          {r.description && <p className="mt-0.5 truncate text-xs text-slate-500">{r.description}</p>}
                        </div>
                      </div>
                      {url && (
                        <div className="flex shrink-0 items-center gap-2">
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-obsidian-950 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-500"
                          >
                            <i className={`fas ${r.fileURL ? 'fa-download' : 'fa-external-link-alt'} text-[10px]`} />
                            {r.fileURL ? 'Open File' : 'Open Link'}
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyLink(url)}
                            title="Copy link"
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-300 hover:text-blue-600"
                          >
                            <i className="fas fa-copy text-xs" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                }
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
                      <div className="mt-5 flex items-center gap-2 pt-3">
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-obsidian-950 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-500"
                        >
                          <i
                            className={`fas ${
                              r.fileURL ? 'fa-download' : 'fa-external-link-alt'
                            } text-[11px]`}
                          />
                          {r.fileURL ? 'Open File' : 'Open Link'}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyLink(url)}
                          title="Copy resource link"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <i className="fas fa-copy text-xs" />
                        </button>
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
