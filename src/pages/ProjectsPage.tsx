import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import Navbar from '../components/Navbar.tsx';
import ProjectPreview from '../components/ProjectPreview.tsx';
import CTA from '../components/CTA.tsx';
import Footer from '../components/Footer.tsx';
import { useProjects } from '../lib/projects.ts';
import { useSiteConfig } from '../lib/config.ts';
import { useDocumentMeta } from '../lib/useDocumentMeta.ts';

type StatusFilter = 'All' | 'Finished' | 'Ongoing';
type SortMode = 'featured' | 'newest' | 'title';

export default function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { projects } = useProjects();
  const { config } = useSiteConfig();

  useDocumentMeta(
    `Case Studies | ${config.brandName}`,
    'Engineering case studies, system architectures, and production deployments.',
  );

  const query = searchParams.get('q') || '';
  const activeCategory = searchParams.get('category') || '';
  const statusFilter = (searchParams.get('status') as StatusFilter) || 'All';
  const sortMode = (searchParams.get('sort') as SortMode) || 'featured';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || (key === 'status' && value === 'All') || (key === 'sort' && value === 'featured')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => setSearchParams({}, { replace: true });

  const allCategories = useMemo(
    () => Array.from(new Set(projects.flatMap(p => p.categories || []))).sort(),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter(p => {
      if (activeCategory && !p.categories?.includes(activeCategory)) return false;
      if (statusFilter !== 'All' && (p.status || 'Finished') !== statusFilter) return false;
      if (q) {
        const hay = [p.title, p.summary, ...p.techStack, ...p.categories].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === 'newest') {
      return [...list].sort((a, b) => {
        const da = a.date ? new Date(a.date).getTime() : 0;
        const db = b.date ? new Date(b.date).getTime() : 0;
        return db - da;
      });
    }
    if (sortMode === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [projects, query, activeCategory, statusFilter, sortMode]);

  const hasActiveFilters = Boolean(query || activeCategory || statusFilter !== 'All' || sortMode !== 'featured');

  return (
    <main className="min-h-screen bg-bg-dark pt-28 sm:pt-32">
      <Navbar />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="mb-10">
          <div className="text-xs font-mono uppercase tracking-widest text-brand-light mb-2">
            Archive
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold mb-4">
            Engineering Case Studies
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl">
            A comprehensive look into our technical process, from initial constraints to final system deployment.
          </p>
        </div>

        {/* Search, Status & Sort Controls */}
        <div className="flex flex-col lg:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <label htmlFor="projects-search" className="sr-only">Search case studies</label>
            <input
              id="projects-search"
              name="q"
              type="search"
              value={query}
              onChange={(e) => updateParam('q', e.target.value)}
              placeholder="Search by system name, stack, or domain…"
              autoComplete="off"
              spellCheck={false}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => updateParam('q', '')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white rounded-sm"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl bg-white/[0.03] border border-white/10 p-1" role="group" aria-label="Filter by status">
              {(['All', 'Finished', 'Ongoing'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => updateParam('status', status)}
                  aria-pressed={statusFilter === status}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs transition-all ${statusFilter === status
                      ? 'bg-brand text-white'
                      : 'text-gray-400 hover:text-white'
                    }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <label htmlFor="projects-sort" className="sr-only">Sort case studies</label>
            <select
              id="projects-sort"
              value={sortMode}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 font-mono text-xs text-gray-200 focus:outline-none focus:border-brand"
            >
              <option value="featured" className="bg-bg-dark">Sort: Featured</option>
              <option value="newest" className="bg-bg-dark">Sort: Newest</option>
              <option value="title" className="bg-bg-dark">Sort: A–Z</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2.5 mb-8">
          <button
            type="button"
            onClick={() => updateParam('category', '')}
            aria-pressed={!activeCategory}
            className={`px-3.5 py-1.5 rounded-lg font-mono text-xs transition-all ${!activeCategory
                ? 'bg-brand text-white shadow-[0_0_15px_rgba(108,92,231,0.3)]'
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
          >
            All Systems
          </button>
          {allCategories.map(category => (
            <button
              key={category}
              type="button"
              onClick={() => updateParam('category', activeCategory === category ? '' : category)}
              aria-pressed={activeCategory === category}
              className={`px-3.5 py-1.5 rounded-lg font-mono text-xs transition-all ${activeCategory === category
                  ? 'bg-brand text-white shadow-[0_0_15px_rgba(108,92,231,0.3)]'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
            >
              {category}
            </button>
          ))}

          <span className="ml-auto text-xs font-mono text-gray-500" aria-live="polite">
            Showing {filteredProjects.length} of {projects.length}
          </span>
        </div>

        {filteredProjects.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {filteredProjects.map((project) => (
              <ProjectPreview key={project.slug} project={project} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white/[0.02] rounded-2xl border border-dashed border-white/10 space-y-4">
            <p className="text-gray-400">No case studies match the current filters.</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-lg bg-brand/20 border border-brand/40 text-brand-light text-xs font-mono hover:bg-brand hover:text-white transition-colors"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </section>

      <CTA />

      <Footer />
    </main>
  );
}