// Server-selected copy. Client components must import only types from this module.
import type { Locale } from '../types';
import { translations, type TranslationKeys } from './translations';
import { interfaceCopy } from './interfaceCopy';
import { landingContent } from './landingContent';
import { landingResearch } from './landingResearch';
import { landingHelperCopy, landingReviewCopy } from './landingHelperCopy';
import { resourceCopy, resourceLabels, resourceNotice } from './resourceCopy';
import { pricingCopy, pricingLabel, pricingNotice } from './pricingCopy';
import { billingCopy } from './billingCopy';
import { businessLetterCopy } from './businessLetterCopy.mjs';
import { blogCopy } from './blogContent.mjs';
import { footerContext } from './footerContext';
import { getMetadata, legalLanguageNotice } from './seo';
import { publicWorkflows } from './workflow.mjs';
import type { Page } from './routing';
import type { DashboardCopy } from './dashboardCopy';

export function getLocaleData(locale: Locale) {
  const copy = interfaceCopy(locale);
  return {
    // Preserve the existing English fallback, but send just the selected language.
    messages: selectMessages(locale, ['about', 'privacy', 'terms', 'footerLinks', 'footerHome', 'footerGenerator', 'footerLegal', 'footerAbout', 'footerPrivacy', 'footerTerms', 'footerCopyright', 'cookieBannerText', 'cookieLearnMore', 'cookieReject', 'cookieAccept', 'backToTop']),
    shell: {
      interface: { menu: copy.menu, start: copy.start, language: copy.language },
      resources: resourceLabels[locale],
      pricing: pricingLabel[locale],
      blog: blogCopy[locale].label,
      footer: footerContext[locale],
      christmasOffer: {
        en: 'Christmas Offer — 40% Off',
        es: 'Oferta de Navidad — 40% de descuento',
        fr: 'Offre de Noël — 40 % de réduction',
        ru: 'Рождественское предложение — скидка 40%',
        nl: 'Kerstaanbieding — 40% korting',
        pt: 'Oferta de Natal — 40% de desconto',
        ar: 'عرض عيد الميلاد — خصم 40٪',
      }[locale],
    },
  };
}
export type LocaleData = ReturnType<typeof getLocaleData>;

export type PageCopy = {
  dashboard?: DashboardCopy;
  messages?: Partial<Record<TranslationKeys, string>>;
  interface?: ReturnType<typeof interfaceCopy>;
  landing?: ReturnType<typeof landingContent>;
  landingResearch?: ReturnType<typeof landingResearch>;
  landingReviews?: ReturnType<typeof landingReviewCopy>;
  resource?: Partial<ReturnType<typeof resourceCopy>>;
  pricing?: ReturnType<typeof pricingCopy>;
  pricingTeaser?: Pick<ReturnType<typeof pricingCopy>, 'teaser' | 'view'>;
  billing?: ReturnType<typeof billingCopy>;
  business?: typeof businessLetterCopy.en;
  resourceNotice?: string;
  pricingNotice?: string;
  legalNotice?: string;
  aboutDescription?: string;
};

export function getPageCopy(locale: Locale, page: Page): PageCopy {
  const copy: PageCopy = {};
  if (page === '/') {
    copy.messages = selectMessages(locale, Object.keys(translations.en).filter(key => key.startsWith('landing')) as TranslationKeys[]);
  }
  if (['/about', '/privacy', '/terms'].includes(page)) {
    copy.messages = { ...copy.messages, ...selectMessages(locale, ['backToGenerator']) };
  }
  if (page === '/') {
    copy.interface = interfaceCopy(locale);
    copy.landing = landingContent(locale);
    copy.landingResearch = landingResearch(locale);
    copy.landingReviews = landingReviewCopy(locale);
    const pricing = pricingCopy(locale);
    // Landing uses only the teaser; never serialize the entire pricing table here.
    copy.pricingTeaser = { teaser: pricing.teaser, view: pricing.view };
  }
  if (['/', '/features', '/guides', '/compare'].includes(page)) {
    const resource = resourceCopy(locale, page === '/compare' || page === '/guides' ? page : undefined);
    const comparison = ['compareHeading', 'compareIntro', 'product', 'price', 'focus', 'ownPeriod', 'ownFocus', 'reziPeriod', 'reziFocus', 'tealPeriod', 'tealFocus', 'source', 'checked', 'fair'] as const;
    const keys: (keyof typeof resource)[] = page === '/' ? ['compareHeading', 'viewCompare', 'beforeSend', 'guideSection', 'guideSectionIntro', 'reviewSteps', 'viewGuides', 'generic', 'genericExample', 'specific', 'specificExample', 'exampleNote']
      : page === '/features' ? ['featuresTitle', 'featuresIntro', 'features', 'limitsTitle', 'limits', 'start']
      : page === '/guides' ? ['guidesTitle', 'guidesIntro', 'guides', 'useOutline', 'outlineNote', 'beforeSend', 'checks', 'start']
      : [...comparison, 'compareTitle', 'choiceTitle', 'choice', 'featuresTitle', 'start'];
    copy.resource = Object.fromEntries(keys.map(key => [key, resource[key]]));
    if (page === '/') Object.assign(copy.resource, landingHelperCopy(locale));
    copy.resourceNotice = page === '/' || page === '/compare' || page === '/guides' ? '' : resourceNotice[locale];
    if (publicWorkflows.includes('email')) copy.business = businessLetterCopy[locale];
  }
  if (page === '/pricing' || page === '/dashboard/billing' || page === '/dashboard/settings') {
    copy.pricing = pricingCopy(locale);
    copy.billing = billingCopy(locale);
    copy.pricingNotice = pricingNotice[locale];
  }
  if (page === '/about') copy.aboutDescription = getMetadata(locale, page).description;
  if (page === '/terms') copy.legalNotice = legalLanguageNotice[locale];
  return copy;
}

function selectMessages(locale: Locale, keys: TranslationKeys[]) {
  return Object.fromEntries(keys.map(key => [key, translations[locale][key] || translations.en[key]])) as Partial<Record<TranslationKeys, string>>;
}
