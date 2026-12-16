import LocalizedInfoPage from '@/components/marketing/LocalizedInfoPage';
import '../../new-landing-page/new-landing.css';
import '../../new-landing-page/marketing-pages.css';
import type { Locale } from '@/types';
import { marketingPageMetadata } from "@/lib/marketing-page-metadata";
export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => marketingPageMetadata(params, "features");
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <LocalizedInfoPage locale={locale as Locale} page="features"/>;
}
