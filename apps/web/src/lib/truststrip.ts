/**
 * Homepage trust strip under the hero. CMS items (homePage.trustStrip) win; an empty array uses the built-in three.
 * Items without a label are dropped, so no placeholder text can ever render.
 */
import { compact } from './content';
import type { IconName } from '../components/Icon.astro';

export const TRUST_ICONS = ['shield', 'user', 'pin', 'calendar'] as const;
export type TrustIcon = (typeof TRUST_ICONS)[number];

/** Dropdown value -> Icon.astro name. */
export const TRUST_ICON_NAME: Record<TrustIcon, IconName> = {
  shield: 'shield-check',
  user: 'user',
  pin: 'map-pin',
  calendar: 'calendar',
};

export const TRUST_FALLBACK: ReadonlyArray<{ label: string; icon: TrustIcon }> = [
  { label: 'Fully insured', icon: 'shield' },
  { label: 'Trained, uniformed crews', icon: 'user' },
  { label: 'Chilliwack to Abbotsford', icon: 'pin' },
];

interface CmsItem {
  _key?: string | null;
  label?: string | null;
  icon?: string | null;
}

const isIcon = (v: unknown): v is TrustIcon => (TRUST_ICONS as readonly string[]).includes(v as string);

export function resolveTrustStrip(cms: ReadonlyArray<CmsItem | null> | null | undefined) {
  const fromCms = compact(cms).filter((i) => i.label?.trim());
  const source = fromCms.length ? fromCms.map((i) => ({ label: i.label as string, icon: i.icon })) : TRUST_FALLBACK;
  return source.map((i, n) => ({
    key: `t${n}`,
    label: i.label.trim(),
    icon: TRUST_ICON_NAME[isIcon(i.icon) ? i.icon : 'shield'],
  }));
}
