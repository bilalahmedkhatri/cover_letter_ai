import ReviewLoginForm from '@/components/marketing/ReviewLoginForm';
import LandingMotion from '@/app/new-landing-page/LandingMotion';
import '@/app/new-landing-page/new-landing.css';
import '@/app/new-landing-page/marketing-pages.css';
import '@/app/new-landing-page/login/login.css';
import { pageMetadata } from "@/lib/page-metadata";
import { requestIdentity } from '@/lib/auth/access';
import { redirect } from 'next/navigation';
export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => pageMetadata(params, "/login");
export default async function Page({params, searchParams}: {params: Promise<{locale:string}>; searchParams: Promise<{token?:string}>}) {
  const {locale}=await params;
  const {token}=await searchParams;
  if(!token && await requestIdentity()) redirect(`/${locale}/dashboard`);
  return <div className="nl" id="nl-top"><LandingMotion/><main className="nl-login-stage"><ReviewLoginForm/></main></div>;
}
