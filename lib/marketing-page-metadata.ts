import type { Metadata } from 'next';
import { pageMetadata } from './page-metadata';
import { marketingTitles, marketingDescriptions, type MarketingSlug } from '../components/marketing/SupportingPages';
export async function marketingPageMetadata(params:Promise<{locale:string}>,slug:MarketingSlug):Promise<Metadata>{
  const meta=await pageMetadata(params,`/${slug}`);
  if((await params).locale!=='en')return meta;
  const title=marketingTitles[slug]+' | AILetterGen',description=marketingDescriptions[slug];
  return {...meta,title:{absolute:title},description,openGraph:{...meta.openGraph,title,description},twitter:{...meta.twitter,title,description}};
}
