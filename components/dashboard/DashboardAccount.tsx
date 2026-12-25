'use client';
import { useDashboardCopy } from '@/hooks/use-dashboard-copy';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAccount } from '@/contexts/AccountContext';
import { useGeneration } from '@/contexts/GenerationContext';
import { useLocale } from '@/contexts/LocaleContext';
import { accountRequest } from '@/services/authClient';
import { publicWorkflows } from '@/services/workflow.mjs';

type Summary = {
  profile: { name: string; skills: string; experience: string };
  freeRemaining: number;
  account: null | { active: boolean; plan: string; credits: number; remaining: {standardLetters:number;premiumLetters:number;universityResearch:number} };
};
const Context = createContext<{ data: Summary | null; refresh: () => Promise<void>; workflows: readonly string[] }>({ data: null, refresh: async () => {}, workflows: publicWorkflows });
export const useDashboardAccount = () => useContext(Context);

export default function DashboardAccount({ children, workflows }: { children: ReactNode; workflows: string[] }) {
  const d = useDashboardCopy();
  const { user } = useAccount();
  const { historyRevision } = useGeneration();
  const { locale } = useLocale();
  const pathname = usePathname();
  const [summary, setSummary] = useState<{owner: string; data: Summary} | null>(null);
  const data = summary?.owner === user?.id ? summary?.data ?? null : null;
  const requestVersion = useRef(0);
  const [error, setError] = useState(false);
  const plan = data?.account?.active ? data.account.plan : 'Free';
  const refresh = useCallback(async () => {
    const version = ++requestVersion.current;
    if (!user?.id) { setSummary(null); setError(false); return; }
    try { const result = await accountRequest(); if (version === requestVersion.current) { setSummary({owner:user.id,data:result}); setError(false); } }
    catch { if (version === requestVersion.current) setError(true); }
  }, [user?.id]);
  useEffect(() => { void refresh(); return () => { requestVersion.current++; }; }, [refresh, pathname, historyRevision]);
  return <Context.Provider value={{ data, refresh, workflows }}>
    <div aria-label={d('Subscription and credits')} className="mx-auto mb-4 flex min-h-10 w-full max-w-7xl items-center justify-end px-4 pt-3 text-sm sm:px-6 lg:px-8">
      {error ? <span role="status" aria-label={d('Plan unavailable')}>—</span> : data ?
        <Link href={`/${locale}/dashboard/billing`} className="font-medium">{plan === 'Free' ? `${d('Free')} · ${new Intl.NumberFormat(locale).format(data.freeRemaining)}/${new Intl.NumberFormat(locale).format(5)} ${d('weekly standard credits')}` : `${plan.charAt(0).toUpperCase() + plan.slice(1)} ${new Intl.NumberFormat(locale).format(data.account!.credits)} ${d('Credits')}`}</Link>
      : null}
    </div>
    {children}
  </Context.Provider>;
}
