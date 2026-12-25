import Link from "next/link";
import React, { useEffect, useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Menu, X, ChevronDown, Gift } from "lucide-react";
import { useAccount } from "../contexts/AccountContext";
import Brand from "./Brand";
import { useLocale } from "../contexts/LocaleContext";
import { useRoutePath } from "../contexts/RouteContext";
import { localizedPath, type Page } from "../services/routing";
import { Button } from "./ui/button";
import LanguageSelector from "./LanguageSelector";
import HeaderSnowOverlay from "./HeaderSnowOverlay";
import "./Header.css";

export default function Header({refreshed=false}:{refreshed?:boolean}) {
  const { locale, t, shell } = useLocale();
  const copy = shell.interface;
  const { user } = useAccount();
  const pathname = useRoutePath();
  const isActive = (page: Page) => {
    const destination = localizedPath(locale, page);
    return pathname === destination || pathname.startsWith(`${destination}/`);
  };
  const accountLabels = {
    en: ["Account", "Sign in"],
    ru: ["Кабинет", "Войти"],
    es: ["Cuenta", "Iniciar sesión"],
    fr: ["Compte", "Connexion"],
    nl: ["Account", "Inloggen"],
    pt: ["Conta", "Entrar"],
    ar: ["الحساب", "تسجيل الدخول"],
  };
  const accountLink = (
    <Link className="header-link" aria-current={isActive(user ? "/account" : "/login") ? "page" : undefined} href={localizedPath(locale, user ? "/account" : "/login")}>
      {accountLabels[locale][user ? 0 : 1]}
    </Link>
  );
  const blogBase = localizedPath(locale, "/blog");
  const isBlogPage = pathname === blogBase || pathname.startsWith(`${blogBase}/`);
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    // Separate thresholds avoid flicker when shrinking the sticky header changes scrollY.
    const update = () => setCompact(current => window.scrollY > (current ? 16 : 80));
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  const resources = shell.resources;
  const resourceLinks = (["/blog", "/guides", "/compare", "/about"] as const).map(
    (page, index) => (
      <Link
        key={page}
        href={localizedPath(locale, page)}
        aria-current={isActive(page) ? "page" : undefined}
        className="header-link text-sm"
      >
        {[shell.blog, resources[1], resources[2], t("about")][index]}
      </Link>
    ),
  );
  const links = (
    <>
      <Link
        href={localizedPath(locale, "/dashboard")}
        className="header-link"
        aria-current={isActive("/dashboard") ? "page" : undefined}
      >
        {t("footerGenerator")}
      </Link>
      <Link
        href={localizedPath(locale, "/features")}
        className="header-link"
        aria-current={isActive("/features") ? "page" : undefined}
      >
        {resources[0]}
      </Link>
      <Link
        href={localizedPath(locale, "/pricing")}
        className="header-link"
        aria-current={isActive("/pricing") ? "page" : undefined}
      >
        {shell.pricing}
      </Link>
    </>
  );
  return (
    <header dir={locale === "ar" ? "rtl" : "ltr"} data-compact={compact} className="site-header header-winter sticky top-0 z-30 border-b backdrop-blur-md">
      <p className="header-offer relative z-20">
        <Gift size={14} aria-hidden="true" />
        <span>{shell.christmasOffer}</span>
      </p>
      <HeaderSnowOverlay />
      <div className="header-bar relative z-20 mx-auto flex max-w-screen-xl items-center justify-between gap-3 px-5 sm:px-8 lg:px-10">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Link
          href={localizedPath(locale, "/")}
          className="brand"
          aria-label="AI Letter Generator Homepage"
        >
          <Brand />
        </Link>
        {isBlogPage && <Link href={blogBase} prefetch={false} className="header-link shrink-0 whitespace-nowrap text-sm font-medium sm:text-base" aria-current="page"><span aria-hidden="true">/</span>&nbsp;Blog</Link>}
        </div>
        <nav
          aria-label={copy.menu}
          className="header-nav hidden items-center gap-1 text-sm xl:flex"
        >
          {links}
          {accountLink}
          <DropdownMenu.Root dir={locale === "ar" ? "rtl" : "ltr"}>
            <DropdownMenu.Trigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="header-link"
                data-active={(["/blog", "/guides", "/compare", "/about"] as const).some(isActive) || undefined}
              >
                {resources[3]}
                <ChevronDown size={14} />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="start"
                sideOffset={14}
                className={`header-nav header-winter-menu z-50 flex min-w-48 flex-col gap-1 rounded-xl border p-2 shadow-lg ${refreshed ? 'marketing-menu' : ''}`}
              >
                {resourceLinks.map((link, index) => (
                  <DropdownMenu.Item asChild key={index}>
                    {link}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </nav>
        <div className="header-actions flex items-center gap-1 sm:gap-2">
          <LanguageSelector menuClassName={`header-winter-menu ${refreshed ? 'marketing-menu' : ''}`} />
          <Button asChild size="sm" className="hidden xl:inline-flex">
            <Link href={localizedPath(locale, "/dashboard")}>{copy.start}</Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden"
            aria-label={copy.menu}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          aria-label={copy.menu}
          className="header-nav header-mobile relative z-20 flex flex-col gap-1 border-t px-6 py-5 xl:hidden"
        >
          {links}
          {resourceLinks}
          {accountLink}
          {refreshed && <Button asChild><Link href={localizedPath(locale, "/dashboard")}>{copy.start}</Link></Button>}
          <Link className="header-link" aria-current={isActive("/privacy") ? "page" : undefined} href={localizedPath(locale, "/privacy")}>{t("privacy")}</Link>
        </nav>
      )}
    </header>
  );
}
