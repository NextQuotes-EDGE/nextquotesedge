import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, Github, Linkedin, Mail, ArrowUpRight } from 'lucide-react';
import { useSiteConfig } from '../lib/config.ts';
import { useContactModal } from '../lib/ContactModalContext.tsx';

export default function Footer() {
  const { config } = useSiteConfig();
  const { open } = useContactModal();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#080B13]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white font-bold text-lg" aria-label={`${config.brandName} home`}>
              <div className="p-2 bg-brand/15 border border-brand/30 rounded-lg">
                <Terminal className="w-4 h-4 text-brand" aria-hidden="true" />
              </div>
              <span className="tracking-tight">{config.brandName}</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
              {config.footer?.tagline ||
                'Engineered for high-stakes reliability, low-latency throughput, and long-term maintainability.'}
            </p>
            {config.availability?.enabled && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                {config.availability.label}
              </div>
            )}
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-widest text-gray-500">Navigation</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-white transition-colors">
                  Case Studies
                </Link>
              </li>
              <li>
                <Link to="/#services" className="hover:text-white transition-colors">
                  Expertise
                </Link>
              </li>
              <li>
                <Link to="/#about" className="hover:text-white transition-colors">
                  Philosophy
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={open}
                  className="hover:text-white transition-colors text-left"
                >
                  Start a Project
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-widest text-gray-500">Connect</h3>
            <div className="flex flex-wrap gap-2.5">
              {config.socialLinks?.linkedin && (
                <a
                  href={config.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-gray-300 hover:text-white hover:border-brand/40 transition-colors"
                  aria-label="LinkedIn (opens in a new tab)"
                >
                  <Linkedin className="w-3.5 h-3.5 text-brand" aria-hidden="true" /> LinkedIn
                </a>
              )}
              {config.socialLinks?.github && (
                <a
                  href={config.socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-gray-300 hover:text-white hover:border-brand/40 transition-colors"
                  aria-label="GitHub (opens in a new tab)"
                >
                  <Github className="w-3.5 h-3.5 text-brand" aria-hidden="true" /> GitHub
                </a>
              )}
              {config.socialLinks?.email && (
                <a
                  href={`mailto:${config.socialLinks.email}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-gray-300 hover:text-white hover:border-brand/40 transition-colors"
                  aria-label={`Email ${config.socialLinks.email}`}
                >
                  <Mail className="w-3.5 h-3.5 text-brand" aria-hidden="true" /> Email
                </a>
              )}
              <button
                type="button"
                onClick={open}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand/15 border border-brand/30 text-xs font-mono text-brand-light hover:bg-brand hover:text-white transition-colors"
              >
                Inquiry Form <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 font-mono">
          <p>
            &copy; {year} {config.brandName}. Built for reliability.
          </p>
          <div className="flex items-center gap-4">
            <span>{config.about.presence}</span>
            <span className="text-white/20" aria-hidden="true">•</span>
            <Link to="/admin" className="hover:text-brand transition-colors">
              CMS Studio
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}