import React from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero.tsx';
import ProjectPreview from '../components/ProjectPreview.tsx';
import About from '../components/About.tsx';
import CTA from '../components/CTA.tsx';
import Navbar from '../components/Navbar.tsx';
import Footer from '../components/Footer.tsx';
import { useProjects } from '../lib/projects.ts';
import { useSiteConfig } from '../lib/config.ts';
import { useDocumentMeta } from '../lib/useDocumentMeta.ts';
import { Layers, Zap, Cpu, Database, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const { projects: allProjects } = useProjects();
  const { config } = useSiteConfig();
  useDocumentMeta(
    `${config.brandName} | ${config.role}`,
    config.hero.subtext,
  );
  const featuredProjects = allProjects.filter(p => p.featured).slice(0, 3);

  const getIcon = (type: string) => {
    switch (type) {
      case 'Layers': return <Layers className="w-8 h-8 text-brand" aria-hidden="true" />;
      case 'Zap': return <Zap className="w-8 h-8 text-brand" aria-hidden="true" />;
      case 'Cpu': return <Cpu className="w-8 h-8 text-brand" aria-hidden="true" />;
      case 'Database': return <Database className="w-8 h-8 text-brand" aria-hidden="true" />;
      default: return <Zap className="w-8 h-8 text-brand" aria-hidden="true" />;
    }
  };

  const services = config.services.map(s => ({
    ...s,
    icon: getIcon(s.iconType)
  }));

  return (
    <main className="min-h-screen bg-bg-dark pt-16">
      <Navbar />
      <Hero />

      <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="featured-projects">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-brand-light mb-2">
              Selected Work
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">Featured Engineering</h2>
            <p className="text-gray-400">Selected case studies demonstrating system architecture and problem-solving.</p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-mono text-brand-light hover:text-white transition-colors shrink-0"
          >
            View All ({allProjects.length}) <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-8">
          {featuredProjects.map(project => (
            <ProjectPreview key={project.slug} project={project} featured />
          ))}
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white/[0.02] border-y border-white/5" id="services">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <div className="text-xs font-mono uppercase tracking-widest text-brand-light mb-2">
              Capabilities
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Expertise</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">Specializing in systems that require high performance and unwavering uptime.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {services.map((service, idx) => (
              <div key={idx} className="p-6 md:p-8 card-surface rounded-2xl" id={`service-${idx}`}>
                <div className="p-3 rounded-xl bg-brand/10 border border-brand/20 inline-flex mb-6">
                  {service.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{service.title}</h3>
                <p className="text-gray-400 leading-relaxed text-sm sm:text-base">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <About />

      <CTA />

      <Footer />
    </main>
  );
}