import React from 'react';

export interface SiteConfig {
  brandName: string;
  role: string;
  hero: {
    titlePrefix: string;
    titleHighlight: string;
    titleSuffix: string;
    subtext: string;
    ctaText: string;
  };
  about: {
    title: string;
    philosophy: Array<{ title: string; text: string }>;
    portraitUrl: string;
    presence: string;
  };
  services: Array<{
    title: string;
    description: string;
    iconType: string;
  }>;
  whatsappNumber: string;
  footer?: {
    tagline?: string;
  };
  availability?: {
    enabled?: boolean;
    label?: string;
  };
  socialLinks?: {
    linkedin?: string;
    github?: string;
    email?: string;
  };
}

// Full-stack: Fetch from API, fallback to static JSON if needed
import defaultConfig from '../content/site-config.json';

export function useSiteConfig() {
  const [config, setConfig] = React.useState<SiteConfig>(defaultConfig as SiteConfig);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return null;
        return res.json();
      })
      .then((data) => {
        if (active && data && !data.error) {
          setConfig(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { config, loading };
}
