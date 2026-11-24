/**
 * Routes covered by responsive.spec.ts (overflow, tap targets, axe, visual snapshots).
 * Tasks 7-10 append their page paths here; a page task is not done until its routes pass.
 */
export const ROUTES: string[] = ['/_dev/kitchen-sink/', '/'];

export interface Viewport {
  width: number;
  height: number;
}

/** Test viewports from the responsive protocol, plus an 844x390 landscape phone. */
export const VIEWPORTS: Viewport[] = [
  { width: 320, height: 640 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 844, height: 390 },
];

/** Widths at which a full-page visual snapshot is compared (portrait viewports only). */
export const SNAPSHOT_WIDTHS = [360, 768, 1440];
