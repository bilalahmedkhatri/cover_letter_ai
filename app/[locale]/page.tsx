import Content from '@/app/new-landing-page/page';
import { pageMetadata } from "@/lib/page-metadata";
import { notFound } from 'next/navigation';
import { localeCodes, localizedPath, siteOrigin } from '@/services/routing';
import { getNewLandingMetadata } from '@/services/newLandingTranslations';
import { serializeJsonLd } from '@/lib/serialize-json-ld';
import type { Locale } from '@/types';
export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const base = await pageMetadata(params, "/");
  const {locale} = await params;
  const meta = getNewLandingMetadata(locale as Locale);
  return {
    ...base,
    title: { absolute: meta.title },
    description: meta.description,
    openGraph: { ...base.openGraph, title: meta.title, description: meta.description },
    twitter: { ...base.twitter, title: meta.title, description: meta.description },
  };
};
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: code } = await params;
  if (!localeCodes.includes(code as Locale)) notFound();
  const locale = code as Locale;
  const copy = getNewLandingMetadata(locale);
  const url = siteOrigin + localizedPath(locale, '/');
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${siteOrigin}/#website`, url: siteOrigin, name: 'ailettergen', inLanguage: localeCodes },
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: copy.hero,
        description: copy.intro, inLanguage: locale, isPartOf: { '@id': `${siteOrigin}/#website` } },
    ],
  };
  return <>
    <script id="landing-page-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
    <Content locale={locale} standalone={false}/>
  </>;
}
