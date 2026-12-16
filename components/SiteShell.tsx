'use client';
import { useSelectedLayoutSegment, usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import CookieConsentBanner from './CookieConsentBanner';
import BackToTopButton from './BackToTopButton';
import './marketing/marketing-refresh.css';
export default function SiteShell({children}:{children:React.ReactNode}) {
  const segment = useSelectedLayoutSegment();
  const pathname = usePathname();
  const newHome = pathname === "/en" || pathname === "/en/";
  const localizedHome = /^\/(es|fr|ru|nl|pt|ar)\/?$/.test(pathname);
  const landingHome = newHome || localizedHome;
  const dashboard = segment === 'dashboard';
  const refreshed = landingHome || ['features','guides','compare','pricing','about','privacy','terms','guest-post','login'].includes(segment || '');
  return <div className={`${dashboard ? 'min-h-screen' : 'flex min-h-dvh flex-col'} bg-background text-text-primary ${refreshed ? 'marketing-refresh' : ''} ${landingHome ? 'new-home-shell' : ''}`}>
    {!dashboard && <Header refreshed={refreshed}/>}
    {dashboard ? children : <div className="min-w-0 flex-1">{children}</div>}
    {!dashboard && !landingHome && <Footer refreshed={refreshed}/>}
    <CookieConsentBanner/>
    {!dashboard && !landingHome && <BackToTopButton/>}
  </div>;
}
