import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import Navbar from '../components/Navbar.tsx';
import CTA from '../components/CTA.tsx';
import Footer from '../components/Footer.tsx';
import NotFoundPage from './NotFoundPage.tsx';
import { useProjects } from '../lib/projects.ts';
import { useSiteConfig } from '../lib/config.ts';
import { useDocumentMeta } from '../lib/useDocumentMeta.ts';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Tag,
  ExternalLink,
  Github,
  Copy,
  Check,
  ListTree,
} from 'lucide-react';

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
}

function CopyablePre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const codeText =
      React.Children.toArray(children)
        .map((child) => {
          if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
            return String(child.props.children || '');
          }
          return String(child || '');
        })
        .join('') || '';

    navigator.clipboard?.writeText(codeText).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="relative group/code">
      <button
        type="button"
        onClick={handleCopy}
        className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-mono text-gray-300 opacity-0 group-hover/code:opacity-100 transition-opacity"
        aria-label="Copy code block"
      >
        {copied ? <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" /> : <Copy className="w-3 h-3" aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre {...props}>{children}</pre>
    </div>
  );
}

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { projects } = useProjects();
  const { config } = useSiteConfig();

  const currentIndex = projects.findIndex(p => p.slug === slug);
  const project = currentIndex >= 0 ? projects[currentIndex] : undefined;
  const prevProject = currentIndex > 0 ? projects[currentIndex - 1] : undefined;
  const nextProject =
    currentIndex >= 0 && currentIndex < projects.length - 1 ? projects[currentIndex + 1] : undefined;

  useDocumentMeta(
    project ? `${project.title} | ${config.brandName}` : `Not Found | ${config.brandName}`,
    project?.summary,
  );

  const headings = useMemo(() => {
    if (!project?.content) return [];
    return project.content
      .split(/\r?\n/)
      .map((line) => line.match(/^##\s+(.+)$/))
      .filter((m): m is RegExpMatchArray => Boolean(m))
      .map((m) => {
        const title = m[1].trim();
        return { title, id: slugifyHeading(title) };
      });
  }, [project?.content]);

  if (!project) {
    return <NotFoundPage />;
  }

  return (
    <main className="min-h-screen bg-bg-dark pt-28 sm:pt-32">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="max-w-4xl">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-mono text-gray-400 hover:text-brand-light mb-8 transition-colors"
            id="back-to-projects"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" /> Back to Case Studies
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          <article className="lg:col-span-8 xl:col-span-9 min-w-0">
            <header className="mb-12">
              <div className="flex flex-wrap items-center gap-2.5 mb-5">
                {project.status && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-md border ${project.status === 'Ongoing'
                      ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                      : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                      }`}
                  >
                    <Tag className="w-3 h-3" aria-hidden="true" /> {project.status}
                  </span>
                )}
                {project.categories?.map(category => (
                  <span
                    key={category}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-white bg-brand/30 border border-brand/40 px-3 py-1 rounded-md"
                  >
                    {category}
                  </span>
                ))}
                {project.date && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-gray-400 bg-white/5 border border-white/10 px-3 py-1 rounded-md">
                    <Calendar className="w-3 h-3" aria-hidden="true" />{' '}
                    {new Date(project.date).toLocaleDateString('en-US', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-5 leading-tight">
                {project.title}
              </h1>

              <p className="text-lg sm:text-xl text-gray-400 leading-relaxed mb-8">
                {project.summary}
              </p>

              <div className="flex flex-wrap gap-3 mb-8">
                {project.status === 'Finished' && project.projectLink && (
                  <a
                    href={project.projectLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View live system (opens in a new tab)"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand text-white rounded-lg font-semibold hover:bg-brand/90 transition-all text-sm"
                  >
                    View Live System <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}
                {project.status === 'Ongoing' && project.testLink && (
                  <a
                    href={project.testLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Access beta test (opens in a new tab)"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 text-white border border-white/20 rounded-lg font-semibold hover:bg-white/15 transition-all text-sm"
                  >
                    Access Beta Test <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View source code on GitHub (opens in a new tab)"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-gray-200 border border-white/15 rounded-lg font-semibold hover:text-white hover:border-brand/50 transition-all text-sm"
                  >
                    <Github className="w-4 h-4" aria-hidden="true" /> Source Code
                  </a>
                )}
              </div>

              {project.featuredImage && (
                <img
                  src={project.featuredImage}
                  alt={project.title}
                  className="w-full aspect-[16/8] object-cover rounded-2xl border border-white/10 mb-8"
                  loading="lazy"
                  decoding="async"
                />
              )}

              {/* Tech Stack Strip */}
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                <div className="text-[11px] font-mono uppercase tracking-widest text-gray-500 mb-2.5">
                  Architecture &amp; Stack
                </div>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-mono text-brand-light bg-brand/10 border border-brand/25 px-2.5 py-1 rounded-md"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </header>

            {project.highlights && project.highlights.length > 0 && (
              <section className="mb-12 p-6 rounded-2xl bg-brand/[0.06] border border-brand/20">
                <h2 className="text-base font-mono uppercase tracking-wider text-brand-light mb-4">
                  Key Highlights
                </h2>
                <ul className="space-y-2.5">
                  {project.highlights.map((highlight, i) => (
                    <li key={i} className="flex items-start gap-3 text-gray-200 text-sm sm:text-base">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-brand shrink-0" aria-hidden="true" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="markdown-body">
              <ReactMarkdown
                components={{
                  h2: ({ children, ...props }) => {
                    const text = String(children || '');
                    return (
                      <h2 id={slugifyHeading(text)} {...props}>
                        {children}
                      </h2>
                    );
                  },
                  pre: CopyablePre,
                }}
              >
                {project.content}
              </ReactMarkdown>
            </div>

            {/* Prev / Next Navigation */}
            {(prevProject || nextProject) && (
              <nav
                aria-label="Case study navigation"
                className="mt-16 pt-8 border-t border-white/10 grid sm:grid-cols-2 gap-4"
              >
                {prevProject ? (
                  <Link
                    to={`/projects/${prevProject.slug}`}
                    className="p-5 rounded-xl card-surface flex flex-col gap-1 group"
                  >
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-gray-500 group-hover:text-brand-light">
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" /> Previous Case Study
                    </span>
                    <span className="font-semibold text-white group-hover:text-brand-light transition-colors">
                      {prevProject.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}

                {nextProject && (
                  <Link
                    to={`/projects/${nextProject.slug}`}
                    className="p-5 rounded-xl card-surface flex flex-col items-end text-right gap-1 group"
                  >
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-gray-500 group-hover:text-brand-light">
                      Next Case Study <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span className="font-semibold text-white group-hover:text-brand-light transition-colors">
                      {nextProject.title}
                    </span>
                  </Link>
                )}
              </nav>
            )}
          </article>

          {/* Sticky Table of Contents (Desktop) */}
          {headings.length > 0 && (
            <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 sticky top-28" aria-label="Table of contents">
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-gray-400 mb-4">
                  <ListTree className="w-3.5 h-3.5 text-brand" aria-hidden="true" /> On This Page
                </div>
                <ul className="space-y-2.5 text-sm">
                  {headings.map((h) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="block text-gray-400 hover:text-brand-light transition-colors leading-snug"
                      >
                        {h.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>
      </div>

      <CTA />

      <Footer />
    </main>
  );
}