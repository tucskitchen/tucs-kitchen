import content from './data/content.json';
import type { ImageMetadata } from 'astro';

export type Lang = 'en' | 'fr';
export const T = content.T as Record<Lang, any>;
export const SVS = content.SVS as any[];
export const GAL = content.GAL as { src: string; cat: string; en: string; fr: string }[];
export const TABLES = content.TABLES as string[];
export const IG = content.IG as string[];

const files = import.meta.glob<{ default: ImageMetadata }>('./assets/img/*.{jpg,png}', { eager: true });
export function img(name: string): ImageMetadata {
  const f = files[`./assets/img/${name}`];
  if (!f) throw new Error(`Missing image: ${name}`);
  return f.default;
}
export const homeHref = (lang: Lang) => (lang === 'fr' ? '/fr/' : '/');

// Section anchors shown in the address bar (#…): French words on the French page
export const ANCHOR = {
  en: { inquire: 'inquire', gallery: 'gallery' },
  fr: { inquire: 'contact', gallery: 'galerie' },
} as const;
