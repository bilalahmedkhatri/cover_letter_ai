import 'server-only';
import { Children, cloneElement, isValidElement, type ReactNode } from 'react';
import type { Locale } from '@/types';
import { newLandingTranslations } from '@/services/newLandingTranslations';

// Translate the text in the existing landing layout without duplicating its JSX.
export function translateLanding(node: ReactNode, locale: Locale): ReactNode {
  if (locale === 'en' || node == null || typeof node === 'boolean') return node;
  if (typeof node === 'string') {
    const trimmed = node.trim();
    if (!trimmed) return node;
    const translated = newLandingTranslations[locale][trimmed];
    if (!translated) return node;
    return node.replace(trimmed, translated);
  }
  if (typeof node === 'number') return node;
  if (Array.isArray(node)) return node.map(child => translateLanding(child, locale));
  if (!isValidElement(node)) return node;

  const props = node.props as Record<string, unknown>;
  const changes: Record<string, unknown> = {};
  for (const key of ['alt', 'aria-label', 'tag', 'title']) {
    if (typeof props[key] === 'string') changes[key] = translateLanding(props[key], locale);
  }
  if ('children' in props) changes.children = Children.map(props.children as ReactNode, child => translateLanding(child, locale));
  return cloneElement(node, changes);
}
