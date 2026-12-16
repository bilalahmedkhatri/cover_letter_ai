import LocalizedInfoPage from '@/components/marketing/LocalizedInfoPage';
import { marketingPageMetadata } from "@/lib/marketing-page-metadata";
import type { Locale } from '@/types';
export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => marketingPageMetadata(params, "privacy");
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <LocalizedInfoPage locale={locale as Locale} page="privacy"/>;
}
