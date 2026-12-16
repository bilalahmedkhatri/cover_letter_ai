import LocalizedPricing from '@/components/marketing/LocalizedPricing';
import type { Locale } from '@/types';
import { marketingPageMetadata } from "@/lib/marketing-page-metadata";
export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => marketingPageMetadata(params, "pricing");
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <LocalizedPricing locale={locale as Locale}/>;
}
