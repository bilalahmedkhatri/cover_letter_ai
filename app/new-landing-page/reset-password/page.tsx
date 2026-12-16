import type { Metadata } from 'next';
import AppProviders from '@/components/AppProviders';
import { getLocaleData } from '@/lib/locale-data';
import { requestIdentity } from '@/lib/auth/access';
import { redirect } from 'next/navigation';
import { ReviewHeader, ReviewFooter } from '@/components/marketing/ReviewNavigation';
import ReviewLoginForm from '@/components/marketing/ReviewLoginForm';
import LandingMotion from '../LandingMotion';
import '../new-landing.css';
import '../marketing-pages.css';
import '../login/login.css';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: { absolute: 'Set a new password | AILetterGen' }, robots: { index: false, follow: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token && await requestIdentity()) redirect('/en/dashboard');
  return <AppProviders locale="en" localeData={getLocaleData('en')}><div className="nl" id="nl-top"><LandingMotion/><div className="nl-page"><ReviewHeader/><main><section className="nl-login-stage"><ReviewLoginForm initialMode="reset"/></section></main><ReviewFooter/></div></div></AppProviders>;
}
