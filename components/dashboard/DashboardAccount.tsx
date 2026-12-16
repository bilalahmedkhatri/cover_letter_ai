'use client';
import { useDashboardCopy } from '@/hooks/use-dashboard-copy';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAccount } from '@/contexts/AccountContext';
import { useLocale } from '@/contexts/LocaleContext';
import { accountRequest } from '@/services/authClient';
import { publicWorkflows } from '@/services/workflow.mjs';

type Summary = {
  profile: { name: string; skills: string; experience: string };
  account: null | { active: boolean; plan: string; credits: number; remaining: {standardLetters:number;premiumLetters:number;universityResearch:number} };
};
const Context = createContext<{ data: Summary | null; refresh: () => Promise<void>; workflows: readonly string[] }>({ data: null, refresh: async () => {}, workflows: publicWorkflows });
export const useDashboardAccount = () => useContext(Context);

export default function DashboardAccount({ children, workflows }: { children: ReactNode; workflows: string[] }) {
  const d = useDashboardCopy();
  const { user } = useAccount();
  const { locale } = useLocale();
  const pathname = usePathname();
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState(false);
  const plan = data?.account?.active ? data.account.plan : 'Free';
  const refresh = useCallback(async () => {
    try { setData(await accountRequest()); setError(false); }
    catch { setError(true); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh, user?.id, pathname]);
  return <Context.Provider value={{ data, refresh, workflows }}>
    <div aria-label={d('Subscription and credits')} className="mx-auto mb-4 flex min-h-10 w-full max-w-7xl items-center justify-end px-4 pt-3 text-sm sm:px-6 lg:px-8">
      {error ? <span role="status" aria-label={d('Plan unavailable')}>—</span> : data ?
        <Link href={`/${locale}/dashboard/billing`} className="font-medium">{plan === 'Free' ? d('Free') : plan.charAt(0).toUpperCase() + plan.slice(1)} {new Intl.NumberFormat(locale).format(data.account?.active ? data.account.credits : 0)} {d('Credits')}</Link>
      : null}
    </div>
    {children}
  </Context.Provider>;
}
