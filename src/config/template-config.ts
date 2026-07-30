import rawConfig from '../../neodmin.config.json';

export const SUPPORTED_LOCALES = ['en', 'zh'] as const;
export const SUPPORTED_THEMES = [
  'claude',
  'neobrutualism',
  'supabase',
  'vercel',
  'mono',
  'notebook',
  'light-green',
  'zen',
  'astro-vista',
  'whatsapp'
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
export type SupportedTheme = (typeof SUPPORTED_THEMES)[number];

interface TemplateConfig {
  appName: string;
  description: string;
  repositoryUrl: string;
  defaultLocale: SupportedLocale;
  defaultTheme: SupportedTheme;
}

export const templateConfig = rawConfig as TemplateConfig;
