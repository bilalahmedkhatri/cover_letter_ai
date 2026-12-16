import React from 'react';
import { useLocale } from '../contexts/LocaleContext';
import { localizedPath } from '../services/routing';
import Brand from './Brand';

const Footer: React.FC<{refreshed?:boolean}> = ({refreshed=false}) => {
  const { t, locale, shell } = useLocale();
  const currentYear = new Date().getFullYear();
  const contribute = {en:'Write for us',es:'Escribe para nosotros',fr:'Écrire pour nous',ru:'Написать для нас',nl:'Schrijf voor ons',pt:'Escreva para nós',ar:'اكتب لنا'}[locale];

  if (refreshed) return <footer className="refresh-footer"><div className="refresh-footer-inner"><div className="refresh-footer-grid"><div className="refresh-footer-brand"><a href={localizedPath(locale,'/')} aria-label={t('footerHome')}><Brand/></a><p>{shell.footer}</p></div><nav aria-label={t('footerLinks')}><h3>{t('footerLinks')}</h3><a href={localizedPath(locale,'/dashboard')}>{t('footerGenerator')}</a><a href={localizedPath(locale,'/features')}>{shell.resources[0]}</a><a href={localizedPath(locale,'/pricing')}>{shell.pricing}</a></nav><nav aria-label={shell.resources[3]}><h3>{shell.resources[3]}</h3><a href={localizedPath(locale,'/guides')}>{shell.resources[1]}</a><a href={localizedPath(locale,'/compare')}>{shell.resources[2]}</a><a href={localizedPath(locale,'/blog')}>{shell.blog}</a><a href={localizedPath(locale,'/guest-post')}>{contribute}</a></nav><nav aria-label={t('footerLegal')}><h3>{t('footerLegal')}</h3><a href={localizedPath(locale,'/about')}>{t('footerAbout')}</a><a href={localizedPath(locale,'/privacy')}>{t('footerPrivacy')}</a><a href={localizedPath(locale,'/terms')}>{t('footerTerms')}</a></nav></div><div className="refresh-footer-bottom">{t('footerCopyright',{year:currentYear.toString()})}</div></div></footer>;
  return (
    <footer className="bg-background border-t border-border mt-20">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <h3 className="text-xl font-semibold text-text-primary"><Brand/></h3>
            <p className="mt-4 text-sm leading-6 text-text-secondary">{shell.footer}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 md:col-span-2">
            <div>
              <h4 className="text-sm font-semibold text-text-primary tracking-wider uppercase">{t('footerLinks')}</h4>
              <ul className="mt-4 space-y-2">
                <li><a href={localizedPath(locale, '/')} className="text-text-secondary hover:text-accent text-sm transition-colors">{t('footerHome')}</a></li>
                <li><a href={localizedPath(locale, '/dashboard')} className="text-text-secondary hover:text-accent text-sm transition-colors">{t('footerGenerator')}</a></li>
                <li><a href={localizedPath(locale, '/pricing')} className="text-text-secondary hover:text-accent text-sm transition-colors">{shell.pricing}</a></li>
                <li><a href={localizedPath(locale, '/blog')} className="text-text-secondary hover:text-accent text-sm transition-colors">{shell.blog}</a></li>
                <li><a href={localizedPath(locale, '/guest-post')} className="text-text-secondary hover:text-accent text-sm transition-colors">{contribute}</a></li>
                {(['/features', '/guides', '/compare'] as const).map((page, index) => <li key={page}><a href={localizedPath(locale, page)} className="text-text-secondary hover:text-accent text-sm transition-colors">{shell.resources[index]}</a></li>)}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-text-primary tracking-wider uppercase">{t('footerLegal')}</h4>
              <ul className="mt-4 space-y-2">
                <li><a href={localizedPath(locale, '/account')} className="text-text-secondary hover:text-accent text-sm">{locale === 'ru' ? 'Кабинет' : 'Your account'}</a></li>
                <li><a href={localizedPath(locale, '/about')} className="text-text-secondary hover:text-accent text-sm transition-colors">{t('footerAbout')}</a></li>
                <li><a href={localizedPath(locale, '/privacy')} className="text-text-secondary hover:text-accent text-sm transition-colors">{t('footerPrivacy')}</a></li>
                <li><a href={localizedPath(locale, '/terms')} className="text-text-secondary hover:text-accent text-sm transition-colors">{t('footerTerms')}</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-8 border-border pt-8 text-start text-xs text-text-muted">
          <p>{t('footerCopyright', { year: currentYear.toString() })}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
