'use client';
import { Input } from "../ui/input";
import React, { useState, useEffect, useRef, useCallback, useTransition } from "react";
import { getAuthClient, authConfigured } from "../../services/authClient";
import { useAccount } from "../../contexts/AccountContext";
import { useLocale } from "../../contexts/LocaleContext";
import { localizedPath } from "../../services/routing";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { submitAuthStep } from "../../services/authFlow.mjs";
import { Spinner } from '../ui/spinner';
import { authUiCopy, authRetryCopy } from './authUiCopy';

export default function ReviewLoginForm({ initialMode = "login" }: { initialMode?: "login" | "signup" | "reset" }) {
  const router = useRouter();
  const { locale } = useLocale();
  const copy = authUiCopy[locale];
  const { user, refresh } = useAccount();

  const [mode, setMode] = useState<"login" | "signup" | "reset">(initialMode);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const submitting = useRef(false);
  const [confirmedSession, setConfirmedSession] = useState(false);
  const redirectRequested = useRef(false);
  const [attempted, setAttempted] = useState(false);
  const [opening, startOpening] = useTransition();
  useEffect(() => {
    const url = new URL(window.location.href);
    setResetToken(url.searchParams.get('token'));
    setReady(true);
  }, []);
  const openDashboard = useCallback(() => {
    redirectRequested.current = true;
    setAttempted(true);
    // Re-read the current login page using the newly issued session cookie.
    // Its server-side identity check redirects to the dashboard. Do not race
    // a client-side replace against refresh or reuse a pre-login route payload.
    startOpening(() => router.refresh());
  }, [router]);
  const shouldOpen = ready && !busy && !resetToken && (confirmedSession || (mode === 'login' && !!user));
  useEffect(() => {
    if (shouldOpen && !redirectRequested.current) openDashboard();
  }, [shouldOpen, openDashboard]);
  const changeMode = (next: "login" | "signup" | "reset") => {
    setMode(next); setPassword(''); setOtp(''); setCodeSent(false);
    setResetToken(null); setMessage('');
  };
  const unavailable=ready && typeof window!=='undefined' && new URLSearchParams(window.location.search).get('unavailable')==='1';
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const confirmation = new FormData(e.currentTarget as HTMLFormElement).get('confirmPassword');
    if (confirmation !== null && confirmation !== password) {
      setMessage(copy.mismatch); return;
    }
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setMessage("");
    try {
      const authClient = await getAuthClient();
      if (!authClient)
        throw new Error(
          copy.notConfigured,
        );
      const result = await submitAuthStep(authClient, {
        mode, resetToken, codeSent, email: email.trim(), password, name: name.trim(), otp,
      });
      if (result.error)
        throw new Error("Authentication request failed.");
      if (mode === "reset" || resetToken) {
        if (mode === "reset" && !codeSent && !resetToken) {
          setCodeSent(true);
          setMessage(copy.codeSent);
        } else {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('token');
          window.history.replaceState({}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
          setResetToken(null);
          setOtp("");
          setMode("login");
          setCodeSent(false);
          setPassword("");
          setMessage(copy.changed);
        }
      } else {
        const session = await authClient.getSession({query:{}});
        setPassword('');
        if (!session.error && session.data?.user) {
          await refresh();
          setConfirmedSession(true);
        } else {
          setMode('login');
          setMessage(copy.verify);
        }
      }
    } catch (error) {
      setMessage(mode === 'reset' || codeSent || resetToken ? copy.resetError : mode === 'signup' ? copy.signupError : copy.loginError);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  return <section className="nl-login-layout" lang={locale} dir={locale==='ar'?'rtl':'ltr'}>
    <div className="nl-login-intro"><p className="nl-tag">{copy.tag}</p><h1 className="nl-login-title">{copy.title}</h1><p className="mt-6 leading-8 text-text-secondary">{copy.intro}</p><ul className="mt-8 space-y-4 text-text-secondary">{copy.benefits.map(benefit=><li key={benefit}>{benefit}</li>)}</ul></div>
    <div className="nl-card nl-login-card">
      {shouldOpen ? <div className="flex flex-col items-center gap-4 text-center">
        {!attempted || opening ? <><Spinner label={copy.opening}/><p>{copy.opening}</p></> : <>
          <p role="status">{copy.unavailable}</p>
          <Button type="button" onClick={openDashboard}>{authRetryCopy[locale]}</Button>
        </>}
      </div> : <>
        <h2 className="text-2xl font-semibold">{resetToken?copy.newPassword:mode==='signup'?copy.signupTitle:mode==='reset'?copy.resetTitle:copy.welcome}</h2>
        <form onSubmit={submit} className="mt-7 space-y-5">
          {mode==='signup' && !resetToken && <label className="block text-sm">{copy.name}<Input required maxLength={120} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-lg border border-border bg-background p-3"/></label>}
          {!resetToken && <label className="block text-sm">{copy.email}<Input required dir="ltr" type="email" autoComplete="email" maxLength={254} readOnly={mode==='reset' && codeSent} value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-border bg-background p-3"/></label>}
          {mode==='reset' && codeSent && <label className="block text-sm">{copy.code}<Input required dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={otp} onChange={e=>setOtp(e.target.value)} className="mt-2 w-full rounded-lg border border-border bg-background p-3"/></label>}
          {(mode!=='reset'||resetToken||codeSent) && <label className="block text-sm">{copy.password}<Input required type="password" minLength={8} maxLength={128} autoComplete={mode==='login'&&!resetToken?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-border bg-background p-3"/></label>}
          {(mode==='signup'||resetToken||(mode==='reset'&&codeSent)) && <label className="block text-sm">{copy.confirm}<Input required type="password" autoComplete="new-password" minLength={8} maxLength={128} name="confirmPassword" onChange={e=>e.currentTarget.setCustomValidity(e.currentTarget.value===password?'':copy.mismatch)} onInput={e=>e.currentTarget.setCustomValidity('')} onBlur={e=>e.currentTarget.setCustomValidity(e.currentTarget.value===password?'':copy.mismatch)}/></label>}
          {mode==='signup' && <p className="text-xs leading-6 text-text-secondary">{copy.consent}<a className="underline" href={localizedPath(locale,'/terms')}>{copy.terms}</a>{copy.and}<a className="underline" href={localizedPath(locale,'/privacy')}>{copy.privacy}</a>.</p>}
          <Button type="submit" disabled={!ready||busy||!authConfigured} className="w-full">{busy?copy.wait:resetToken||(mode==='reset'&&codeSent)?copy.save:mode==='signup'?copy.signup:mode==='reset'?copy.send:copy.signin}</Button>
        </form>
        <div className="mt-5 flex flex-wrap gap-4 text-sm">
          {(mode==='reset'||resetToken)&&<button type="button" disabled={busy} onClick={()=>changeMode('login')} className="text-accent underline">{copy.back}</button>}
          {mode==='reset'&&codeSent&&<button type="button" disabled={busy} onClick={()=>changeMode('reset')} className="text-accent underline">{copy.resend}</button>}
          <button type="button" disabled={!ready||busy} onClick={()=>changeMode(mode==='signup'?'login':'signup')} className="text-accent underline">{mode==='signup'?copy.existing:copy.create}</button>
          <button type="button" disabled={!ready||busy} className="text-text-secondary underline" onClick={()=>changeMode('reset')}>{copy.forgot}</button>
        </div>
      </>}
      {(message||unavailable)&&<p role="status" aria-live="polite" className="mt-5 rounded-lg border border-border p-3 text-sm">{message||copy.unavailable}</p>}
      {!authConfigured&&<p className="mt-5 text-sm">{copy.configuration}</p>}
    </div>
  </section>;
}
