'use client';
import React from 'react';
import TermsContent from './marketing/TermsContent';
import { Button } from './ui/button';
import { useLocale } from '../contexts/LocaleContext';
import { localizedPath } from '../services/routing';
import { usePageCopy } from '@/contexts/PageCopyContext';

const TermsOfService: React.FC = () => {
  const { t, locale } = useLocale();
  const { legalNotice } = usePageCopy();
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-text-primary leading-relaxed">
      <h1 className="editorial-title mb-8">{t('terms')}</h1>
      {locale !== 'en' && <p className="p-3 bg-amber-900/50 border border-amber-700 text-amber-300 text-sm rounded-lg italic">{legalNotice}</p>}
      <TermsContent/>
      <div className="mt-8 pt-6 border-t border-border text-center">
        <Button asChild><a href={localizedPath(locale, '/dashboard')}>
            {t('backToGenerator')}
        </a></Button>
      </div>
    </div>
  );
};

export default TermsOfService;
