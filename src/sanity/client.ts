/// <reference types="vite/client" />
import { useState, useEffect } from 'react';
import { Project } from '../types';
import { projectsData } from '../data/projects';

const SANITY_PROJECT_ID = import.meta.env.VITE_SANITY_PROJECT_ID || 'm3gqjlx8';
const SANITY_DATASET = import.meta.env.VITE_SANITY_DATASET || 'production';
const SANITY_API_VERSION = '2024-01-01';

export interface TimelineItem {
  year: string;
  title: string;
}

export interface SiteSettings {
  heroFirstName: string;
  heroLastName: string;
  portfolioLabel: string;
  heroTagline: string;
  heroLocation: string;
  aboutBio: string;
  timeline: TimelineItem[];
  contactEmail: string;
  contactPhone: string;
  contactLocation: string;
  contactSocialHandle: string;
  contactSocialUrl: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroFirstName: 'ASWIN',
  heroLastName: 'SAJAN',
  portfolioLabel: 'PORTFOLIO 2026',
  heroTagline: "HI, I'M ASWIN — A FULL STACK DEVELOPER BUILDING DIGITAL EXPERIENCES.",
  heroLocation: 'LEICESTER, UNITED KINGDOM',
  aboutBio:
    'I build interactive web applications, intelligent automation systems and AI-powered products. I enjoy turning complex ideas into simple, scalable digital experiences.',
  timeline: [
    { year: '2021', title: 'Infosys, Software & Testing' },
    { year: '2023', title: 'Automation, Automote' },
    { year: '2025', title: 'Full-stack, Ernyg / MSc' },
    { year: '2026', title: 'MSc in Advanced Computer Science, Leicester Uni UK' },
  ],
  contactEmail: 'aswinsdavid@gmail.com',
  contactPhone: '+44 7352681443',
  contactLocation: 'Leicester, UK',
  contactSocialHandle: '@prompteddev',
  contactSocialUrl: 'https://x.com/prompteddev',
};

async function fetchSanityQuery<T>(query: string): Promise<T | null> {
  const host = import.meta.env.PROD ? 'apicdn.sanity.io' : 'api.sanity.io';
  const url = `https://${SANITY_PROJECT_ID}.${host}/v${SANITY_API_VERSION}/data/query/${SANITY_DATASET}?query=${encodeURIComponent(
    query
  )}`;
  const res = await fetch(url, import.meta.env.PROD ? undefined : { cache: 'no-store' });
  if (!res.ok) return null;
  const json = await res.json();
  return json.result ?? null;
}

interface SanityProjectDoc {
  _id: string;
  title?: string;
  category?: string;
  year?: string;
  description?: string;
  tags?: string[];
  url?: string;
  imageUrl?: string;
}

function createImageDrawTexture(
  imageUrl: string,
  fallbackDraw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    fallbackDraw(ctx, w, h);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.drawImage(img, 0, 0, w, h);
    };
    img.src = imageUrl;
  };
}

export function usePortfolioData() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [projects, setProjects] = useState<Project[]>(projectsData);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [sanitySettings, sanityProjects] = await Promise.all([
          fetchSanityQuery<Partial<SiteSettings>>(`*[_type == "siteSettings"][0]`),
          fetchSanityQuery<SanityProjectDoc[]>(
            `*[_type == "project"] | order(order asc, _createdAt asc) {
              _id,
              title,
              category,
              year,
              description,
              tags,
              url,
              "imageUrl": image.asset->url
            }`
          ),
        ]);

        if (cancelled) return;

        if (sanitySettings) {
          setSettings({
            heroFirstName: sanitySettings.heroFirstName || DEFAULT_SITE_SETTINGS.heroFirstName,
            heroLastName: sanitySettings.heroLastName || DEFAULT_SITE_SETTINGS.heroLastName,
            portfolioLabel: sanitySettings.portfolioLabel || DEFAULT_SITE_SETTINGS.portfolioLabel,
            heroTagline: sanitySettings.heroTagline || DEFAULT_SITE_SETTINGS.heroTagline,
            heroLocation: sanitySettings.heroLocation || DEFAULT_SITE_SETTINGS.heroLocation,
            aboutBio: sanitySettings.aboutBio || DEFAULT_SITE_SETTINGS.aboutBio,
            timeline:
              sanitySettings.timeline && sanitySettings.timeline.length > 0
                ? sanitySettings.timeline
                : DEFAULT_SITE_SETTINGS.timeline,
            contactEmail: sanitySettings.contactEmail || DEFAULT_SITE_SETTINGS.contactEmail,
            contactPhone: sanitySettings.contactPhone || DEFAULT_SITE_SETTINGS.contactPhone,
            contactLocation:
              sanitySettings.contactLocation || DEFAULT_SITE_SETTINGS.contactLocation,
            contactSocialHandle:
              sanitySettings.contactSocialHandle || DEFAULT_SITE_SETTINGS.contactSocialHandle,
            contactSocialUrl:
              sanitySettings.contactSocialUrl || DEFAULT_SITE_SETTINGS.contactSocialUrl,
          });
        }

        if (sanityProjects && sanityProjects.length > 0) {
          const mapped: Project[] = sanityProjects.map((doc, idx) => {
            const fallback = projectsData[idx % projectsData.length];
            return {
              id: idx + 1,
              title: doc.title || fallback.title,
              category: doc.category || fallback.category,
              year: doc.year || fallback.year,
              description: doc.description || fallback.description,
              tags: doc.tags && doc.tags.length > 0 ? doc.tags : fallback.tags,
              url: doc.url,
              imageUrl: doc.imageUrl ? `${doc.imageUrl}?w=800&auto=format` : undefined,
              drawTexture: doc.imageUrl
                ? createImageDrawTexture(`${doc.imageUrl}?w=800&auto=format`, fallback.drawTexture)
                : fallback.drawTexture,
            };
          });
          setProjects(mapped);
        }
      } catch {
        // Keep default fallback data if Sanity is unreachable
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { settings, projects };
}
