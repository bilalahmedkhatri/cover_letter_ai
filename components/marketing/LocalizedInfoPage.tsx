import type { Locale } from '../../types';
import { landingContent } from '../../services/landingContent';
import { landingResearch } from '../../services/landingResearch';
import { resourceCopy } from '../../services/resourceCopy';
import { resourceLabels } from '../../services/resourceCopy';
import { compareGuide } from '../../services/compareGuide';
import { privacyPolicyCopy } from '../../services/privacyPolicyCopy';
import { getMetadata } from '../../services/seo';
import { localizedPath } from '../../services/routing';
import LandingMotion from '../../app/new-landing-page/LandingMotion';
import GuideUseOutline from './GuideUseOutline';
import SupportingCopy from './SupportingCopy';
import PageArticle from '../PageArticle';
import '../../app/new-landing-page/new-landing.css';
import '../../app/new-landing-page/marketing-pages.css';

export default function LocalizedInfoPage({locale,page}:{locale:Locale;page:'about'|'guides'|'privacy'|'features'|'compare'}) {
  const content=landingContent(locale);
  if(page==='privacy'){
    const policy=privacyPolicyCopy[locale];
    return <div className="nl" id="nl-top" lang={locale} dir={locale==='ar'?'rtl':'ltr'}><LandingMotion/><main className="mp-content mp-legal"><div className="mp-hero"><h1>{policy.title}</h1></div><nav className="nl-card mp-contents" aria-label={policy.title}>{policy.sections.map((section,index)=><a key={section.title} href={'#policy-'+index}>{section.title}</a>)}</nav><div className="nl-card mp-policy">{policy.sections.map((section,index)=><section id={'policy-'+index} key={section.title}><h2>{section.title}</h2>{section.intro&&<p>{section.intro}</p>}{section.items&&<ul>{section.items.map(item=><li key={item}>{item}</li>)}</ul>}{section.body&&<p>{section.body}</p>}</section>)}</div><PageArticle locale={locale} page="/privacy"/></main></div>;
  }
  if(page==='guides'){
    const copy=resourceCopy(locale,'/guides');
    return <div className="nl" id="nl-top" lang={locale} dir={locale==='ar'?'rtl':'ltr'}><LandingMotion/><main className="mp-content"><div className="mp-hero"><h1>{copy.guidesTitle}</h1><p>{copy.guidesIntro}</p></div>{copy.guides.filter(guide=>guide.kind==='job').map(guide=><section className="nl-card mp-guide" key={guide.kind}><h2>{guide.title}</h2><p>{guide.audience}</p><ol>{guide.steps.map(step=><li key={step}>{step}</li>)}</ol><blockquote>{guide.example}</blockquote><GuideUseOutline locale={locale} prompt={guide.prompt} label={copy.useOutline}/><p>{copy.outlineNote}</p></section>)}<section className="nl-card mp-note"><h2>{copy.beforeSend}</h2><ul>{copy.checks.map(check=><li key={check}>{check}</li>)}</ul></section><SupportingCopy path={`/${locale}/${page}`}/></main></div>;
  }
  if(page==='features'){
    const copy=resourceCopy(locale,'/features'),research=landingResearch(locale);
    const cards=[content.cases[0],...content.tools,...research.tips.slice(0,2)];
    return <div className="nl" id="nl-top" lang={locale} dir={locale==='ar'?'rtl':'ltr'}><LandingMotion/><main className="mp-content"><div className="mp-hero"><h1>{content.title}</h1><p>{content.intro}</p></div><div className="mp-grid">{cards.map(([heading,body])=><article className="nl-card" key={heading}><h2>{heading}</h2><p>{body}</p><div className="nl-local-skeleton" aria-hidden="true"><div className="nl-feature-piece"><span className="nl-local-dot"/></div></div></article>)}</div><section className="nl-card mp-note"><h2>{locale==='en'||locale==='ru'?copy.limitsTitle:content.reviewTitle}</h2><p>{locale==='en'||locale==='ru'?copy.limits:content.review}</p><a href={localizedPath(locale,'/guides')}>{resourceLabels[locale][1]}</a></section><SupportingCopy path={`/${locale}/${page}`}/></main></div>;
  }
  if(page==='compare'){
    const guide=compareGuide(locale),comparison=resourceCopy(locale,'/compare');
    return <div className="nl" id="nl-top" lang={locale} dir={locale==='ar'?'rtl':'ltr'}><LandingMotion/><main className="mp-content"><div className="mp-hero"><h1>{guide.title}</h1><p>{guide.intro}</p></div><div className="mp-grid">{guide.sections.map(section=><article className="nl-card" key={section.id}><h2>{section.title}</h2>{section.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</article>)}</div><section className="nl-card mp-note"><h2>{comparison.choiceTitle}</h2><p>{comparison.choice}</p><a href={localizedPath(locale,'/features')}>{guide.link}</a></section><SupportingCopy path={`/${locale}/${page}`}/></main></div>;
  }
  const about=getMetadata(locale,'/about').description;
  return <div className="nl" id="nl-top" lang={locale} dir={locale==='ar'?'rtl':'ltr'}><LandingMotion/><main className="mp-content"><div className="mp-hero"><h1>{content.title}</h1><p>{about}</p></div><div className="mp-grid">{content.cases.map(([heading,body])=><article className="nl-card" key={heading}><h2>{heading}</h2><p>{body}</p></article>)}</div><section className="nl-card mp-note"><h2>{content.toolsTitle}</h2><p>{content.intro}</p><ul>{content.tools.map(([heading,body])=><li key={heading}><strong>{heading}</strong> {body}</li>)}</ul></section><section className="nl-card mp-note"><h2>{content.reviewTitle}</h2><p>{content.review}</p><a href={localizedPath(locale,'/privacy')}>{privacyPolicyCopy[locale].title}</a></section></main></div>;
}
