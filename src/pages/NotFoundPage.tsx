import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.tsx';
import Footer from '../components/Footer.tsx';
import { useSiteConfig } from '../lib/config.ts';
import { useDocumentMeta } from '../lib/useDocumentMeta.ts';

export default function NotFoundPage() {
  const { config } = useSiteConfig();
  useDocumentMeta(`Page Not Found | ${config.brandName}`, 'The requested page could not be found.');

  return (
    <main className="min-h-screen bg-bg-dark flex flex-col">
      <Navbar />
      <div className="flex-1 flex flex-col items-center justify-center px-4 pt-28 pb-20 text-center">
        <h1 className="text-7xl sm:text-9xl font-bold text-brand mb-4">404</h1>
        <h2 className="text-2xl sm:text-3xl font-bold mb-6">System Address Not Found</h2>
        <p className="text-gray-400 mb-10 max-w-md mx-auto">
          The requested page does not exist or has been moved to a different node in the network.
        </p>
        <Link
          to="/"
          className="inline-flex px-8 py-3 bg-brand text-white rounded-md font-medium hover:bg-brand/90 transition-all"
        >
          Return to Dashboard
        </Link>
      </div>
      <Footer />
    </main>
  );
}
