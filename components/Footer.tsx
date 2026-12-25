import HeaderSnowOverlay from './HeaderSnowOverlay';
import FooterLink from './FooterLink';
import Brand from './Brand';
import type { Locale } from '@/types';
import { localizedPath } from '@/services/routing';
import { translateLanding } from '@/app/new-landing-page/translateLanding';
import './Footer.css';

export default function Footer({locale="en"}:{locale?:Locale}={}) {
  const root = localizedPath(locale,"/");
  return translateLanding(<footer dir={locale === 'ar' ? 'rtl' : 'ltr'} className="nl-footer nl-shared-footer winter-footer"><HeaderSnowOverlay /><div className="nl-footer-main"><div className="nl-footer-brand"><FooterLink href={root} className="nl-brand"><Brand/></FooterLink><p>Cover letters built around your experience and the role you want.</p><FooterLink className="nl-footer-start" href={localizedPath(locale,"/dashboard")}>Create a cover letter</FooterLink></div><nav aria-label="Product"><h2>Product</h2><FooterLink href={root+'/features'}>Features</FooterLink><FooterLink href={root+'#nl-how'}>How it works</FooterLink><FooterLink href={root+'/pricing'}>Pricing</FooterLink><FooterLink href={localizedPath(locale,"/dashboard")}>Writing workspace</FooterLink></nav><nav aria-label="Resources"><h2>Resources</h2><FooterLink href={root+'/guides'}>Writing guides</FooterLink><FooterLink href={root+'#nl-examples'}>Cover letter examples</FooterLink><FooterLink href={root+'#nl-template'}>Cover letter template</FooterLink><FooterLink href={root+'/compare'}>Compare approaches</FooterLink><FooterLink href={localizedPath(locale,"/blog")}>Application advice</FooterLink></nav><nav aria-label="Company"><h2>Company</h2><FooterLink href={root+'/about'}>About</FooterLink><FooterLink href={localizedPath(locale,"/guest-post")}>Write for us</FooterLink><FooterLink href={localizedPath(locale,"/login")}>Sign in</FooterLink><FooterLink href={root+'/privacy'}>Privacy</FooterLink><FooterLink href={root+'/terms'}>Terms of service</FooterLink></nav></div><div className="nl-footer-bottom"><small>© {new Date().getFullYear()} AILetterGen</small><p>Review the facts. Edit the draft. Make it yours.</p><FooterLink href="#top">Back to top</FooterLink></div></footer>,locale);
}
