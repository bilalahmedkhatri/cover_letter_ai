import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '../new-landing.css';
import '../marketing-pages.css';
import { ReviewHeader, ReviewFooter } from '../../../components/marketing/ReviewNavigation';
import SupportingPage, { marketingSlugs, marketingTitles, marketingDescriptions, type MarketingSlug } from '../../../components/marketing/SupportingPages';
import LandingMotion from '../LandingMotion';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return marketingSlugs.map(slug=>({slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;if(!marketingSlugs.includes(slug as MarketingSlug))notFound();return {title:{absolute:marketingTitles[slug as MarketingSlug]+' | AILetterGen'},description:marketingDescriptions[slug as MarketingSlug],robots:{index:false,follow:false}};}
export default async function Page({params}:Props){const {slug}=await params;if(!marketingSlugs.includes(slug as MarketingSlug))notFound();return <div className="nl" id="nl-top"><LandingMotion/><div className="nl-page"><ReviewHeader active={slug}/><main><SupportingPage slug={slug as MarketingSlug}/></main><ReviewFooter/></div></div>;}
