import Content from '@/components/TermsOfService';
import PublicPage from "@/components/PublicPage";
import SupportingPage from '@/components/marketing/SupportingPages';
import LandingMotion from '@/app/new-landing-page/LandingMotion';
import '@/app/new-landing-page/new-landing.css';
import '@/app/new-landing-page/marketing-pages.css';
import { marketingPageMetadata } from "@/lib/marketing-page-metadata";
export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => marketingPageMetadata(params, "terms");
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return locale === 'en' ? <div className="nl" id="nl-top"><LandingMotion/><main><SupportingPage slug="terms" basePath="/en"/></main></div> : <PublicPage locale={locale} page="/terms"><Content/></PublicPage>;
}
