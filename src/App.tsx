/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AnimatedBackground from './components/AnimatedBackground.tsx';
import ScrollProgress from './components/ScrollProgress.tsx';
import ScrollToHash from './components/ScrollToHash.tsx';
import ContactModal from './components/ContactModal.tsx';
import CommandPalette from './components/CommandPalette.tsx';
import { ContactModalProvider } from './lib/ContactModalContext.tsx';

// Route-level code splitting: pages (and their heavy dependencies such as
// react-markdown) are loaded on first navigation instead of the initial bundle.
const HomePage = lazy(() => import('./pages/HomePage.tsx'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage.tsx'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage.tsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.tsx'));

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

function PageFallback() {
  return (
    <main className="min-h-screen bg-bg-dark flex items-center justify-center">
      <div className="text-brand font-mono animate-pulse">Booting System Node...</div>
    </main>
  );
}

export default function App() {
  return (
    <Router>
      <ContactModalProvider>
        <ScrollProgress />
        <ScrollToHash />
        <AnimatedBackground />
        <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[100] noise-overlay" />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <CommandPalette />
        <ContactModal />
      </ContactModalProvider>
    </Router>
  );
}
