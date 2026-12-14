import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Search, ArrowRight, FileCode2, Compass, MessageSquare, Settings, X } from 'lucide-react';
import { useProjects } from '../lib/projects.ts';
import { useContactModal } from '../lib/ContactModalContext.tsx';

type StatusFilter = 'All' | 'Finished' | 'Ongoing';

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const navigate = useNavigate();
  const { projects } = useProjects();
  const { open: openContact } = useContactModal();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('nqe:open-command-palette', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('nqe:open-command-palette', onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'All' && (p.status || 'Finished') !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q)) ||
        p.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [projects, query, statusFilter]);

  const go = (to: string) => {
    setOpen(false);
    setQuery('');
    navigate(to);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-sm flex justify-end"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Quick search"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:w-[480px] lg:w-[540px] h-dvh bg-[#0B0F19]/95 backdrop-blur-2xl border-l border-white/10 shadow-2xl flex flex-col"
          >
            {/* Header + Search Input */}
            <div className="p-5 border-b border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono uppercase tracking-widest text-brand-light">
                    System Search
                  </span>
                  <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-gray-400">
                    ESC
                  </kbd>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                  aria-label="Close search drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus-within:border-brand transition-colors">
                <Search className="w-4 h-4 text-brand-light shrink-0" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search case studies, stack, or domains..."
                  className="flex-1 bg-transparent text-sm sm:text-base text-white placeholder-gray-500 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-gray-500 hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Quick Status Filter Pills */}
              <div className="flex items-center gap-2">
                {(['All', 'Finished', 'Ongoing'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors ${
                      statusFilter === status
                        ? 'bg-brand text-white'
                        : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {status}
                  </button>
                ))}
                <span className="ml-auto text-xs font-mono text-gray-500">
                  {filteredProjects.length} results
                </span>
              </div>
            </div>

            {/* Scrollable Results */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <div>
                <div className="px-2 pb-2 text-[11px] font-mono uppercase tracking-widest text-gray-500">
                  Case Studies
                </div>
                {filteredProjects.length > 0 ? (
                  <div className="space-y-1.5">
                    {filteredProjects.map((project) => (
                      <button
                        key={project.slug}
                        type="button"
                        onClick={() => go(`/projects/${project.slug}`)}
                        className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.02] border border-transparent hover:border-brand/40 hover:bg-white/[0.05] text-left transition-all group"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="p-2 rounded-lg bg-brand/10 border border-brand/20 mt-0.5 shrink-0">
                            <FileCode2 className="w-4 h-4 text-brand-light" />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-white group-hover:text-brand-light truncate">
                                {project.title}
                              </span>
                              {project.status && (
                                <span
                                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0 ${
                                    project.status === 'Ongoing'
                                      ? 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                                      : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                                  }`}
                                >
                                  {project.status}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                              {project.summary}
                            </p>
                            <div className="text-[11px] font-mono text-gray-500 truncate">
                              {project.techStack.slice(0, 5).join(' / ')}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-brand-light shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="px-3 py-8 text-sm text-gray-500 text-center">
                    No matching case studies found.
                  </p>
                )}
              </div>
            </div>

            {/* Footer Quick Actions */}
            <div className="p-4 border-t border-white/10 bg-white/[0.02] grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => go('/projects')}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 hover:text-white transition-colors"
              >
                <Compass className="w-3.5 h-3.5 text-brand-light" /> All Work
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openContact();
                }}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl bg-brand/15 hover:bg-brand text-xs font-mono text-brand-light hover:text-white transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Contact
              </button>
              <button
                type="button"
                onClick={() => go('/admin')}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 hover:text-white transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-brand-light" /> Studio
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
