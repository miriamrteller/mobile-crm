// SEEDED SNAPSHOT — not written by scripts/sync-tokens.mjs.
// Pulled via the Figma MCP (get_variable_defs) against file xhjUsJeS1VGWiMoAiqVi0D,
// sampling the Contact List, Contacts Table and A-Z Directory frames in both
// Light and Dark mode. This captures the "2 · Theme" semantic collection as
// resolved on those frames — it does NOT include "1 · Palette" primitives
// (the resolved-value tool doesn't expose primitive variable names, only
// final hex values) and is missing a couple of roles not used on the sampled
// frames (e.g. `outline`).
//
// Run `npm run tokens:sync` (needs FIGMA_API_TOKEN, see .env.example) to
// replace this with a real REST API pull that has full palette + theme
// coverage and regenerates this file automatically.

export const palette = {} as const;

export type ColorScheme = 'light' | 'dark';

export interface ThemeTokens {
  onSurface: string;
  onSurfaceVariant: string;
  onSurfaceMuted: string;
  onPrimary: string;
  onPrimaryContainer: string;
  primary: string;
  primaryContainer: string;
  outlineVariant: string;
  success: string;
  successContainer: string;
  warning: string;
  warningContainer: string;
  error: string;
  errorContainer: string;
  qualified: string;
  qualifiedContainer: string;
  scrim: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  surfaceDim: string;
  channelLinkedin: string;
  channelEmail: string;
  channelWhatsapp: string;
  channelWebsite: string;
  channelInstagram: string;
}

export const theme: Record<ColorScheme, ThemeTokens> = {
  light: {
    onSurface: '#1b1b21',
    onSurfaceVariant: '#46464f',
    onSurfaceMuted: '#5d5c66',
    onPrimary: '#ffffff',
    onPrimaryContainer: '#00105c',
    primary: '#3b5bcb',
    primaryContainer: '#dde1ff',
    outlineVariant: '#c7c5d0',
    success: '#146c2e',
    successContainer: '#a6f4b5',
    warning: '#7a5900',
    warningContainer: '#ffdf9e',
    error: '#ba1a1a',
    errorContainer: '#ffdad6',
    qualified: '#7734c4',
    qualifiedContainer: '#eddcff',
    scrim: '#000005',
    surfaceContainerLowest: '#ffffff',
    surfaceContainerLow: '#f6f3fb',
    surfaceContainerHigh: '#eae7ef',
    surfaceContainerHighest: '#e4e1e9',
    surfaceDim: '#dcdae2',
    channelLinkedin: '#0d59a6',
    channelEmail: '#4d668c',
    channelWhatsapp: '#1a9454',
    channelWebsite: '#0d8080',
    channelInstagram: '#b83380',
  },
  dark: {
    onSurface: '#e4e1e9',
    onSurfaceVariant: '#c7c5d0',
    onSurfaceMuted: '#c7c5d0',
    onPrimary: '#001e92',
    onPrimaryContainer: '#dde1ff',
    primary: '#bac6ff',
    primaryContainer: '#1b3fb0',
    outlineVariant: '#46464f',
    success: '#7ddc8e',
    successContainer: '#005321',
    warning: '#f5bf3f',
    warningContainer: '#5c4200',
    error: '#ffb4ab',
    errorContainer: '#93000a',
    qualified: '#d9b9ff',
    qualifiedContainer: '#5e17a8',
    scrim: '#000005',
    surfaceContainerLowest: '#0c0e14',
    surfaceContainerLow: '#1b1b21',
    surfaceContainerHigh: '#292a30',
    surfaceContainerHighest: '#34343a',
    surfaceDim: '#12141a',
    channelLinkedin: '#9cc5ff',
    channelEmail: '#b0c2e0',
    channelWhatsapp: '#7ddc8e',
    channelWebsite: '#4fdcda',
    channelInstagram: '#ffa9dc',
  },
};
