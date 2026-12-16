import type { Locale } from '../../types';
import { localizedPath } from '../../services/routing';
import { interfaceCopy } from '../../services/interfaceCopy';
import { landingContent } from '../../services/landingContent';
import { landingResearch } from '../../services/landingResearch';
import { resourceCopy } from '../../services/resourceCopy';
import LandingMotion from './LandingMotion';
import './new-landing.css';
import './marketing-pages.css';

function Lines(){return <div className="nl-local-lines" aria-hidden="true"><i/><i/><i/><i/><i/></div>}
export default function LocalizedLanding({locale}:{locale:Locale}) {
  const ui=interfaceCopy(locale),content=landingContent(locale),research=landingResearch(locale),guide=resourceCopy(locale,'/guides').guides[0];
  const start=localizedPath(locale,'/dashboard');
  const features=[content.cases[0],...content.tools,...research.tips.slice(0,2)];
  return <main className="nl" id="nl-top" lang={locale} dir={locale==='ar'?'rtl':'ltr'}><LandingMotion/><div className="nl-page">
    <section className="nl-hero"><div className="nl-hero-copy"><span className="nl-tag">{ui.eyebrow}</span><h1 className="whitespace-pre-line">{ui.hero}</h1><p>{ui.intro}</p><div className="nl-actions"><a className="nl-btn" href={start}>{ui.start}</a><a className="nl-btn nl-secondary" href="#nl-how">{ui.explore}</a></div></div>
      <div className="nl-showcase"><div className="nl-hero-slot"><div className="nl-floating nl-story"><div className="nl-card-top"><span>{ui.stageOne}</span></div><div className="nl-orbit" aria-hidden="true"><span>CV</span><span>01</span><span>02</span><span>03</span><span>04</span><span>05</span></div><small>{content.checklist[1]}</small></div></div>
        <div className="nl-hero-slot"><div className="nl-floating nl-letter-preview"><div className="nl-card-top"><span>{ui.sample}</span><span className="nl-pill">{ui.stageThree}</span></div><div className="nl-document"><span className="nl-doc-label">{ui.sampleTitle}</span><strong>{ui.sampleGreeting}</strong><hr/><p>{ui.sampleBody}</p><Lines/></div></div></div>
        <div className="nl-hero-slot"><div className="nl-floating nl-tone"><div className="nl-card-top"><span>{ui.stageThree}</span></div><div className="nl-tone-options"><span>{ui.language}</span><span>{ui.stageTwo}</span></div><div className="nl-tone-sentence">{ui.sampleClosing}</div></div></div>
      </div><div className="nl-contours" aria-hidden="true"><i/><i/><i/><i/></div></section>
    <section className="nl-section" id="nl-features"><div className="nl-section-title"><span className="nl-tag">{ui.workspace}</span><h2>{content.toolsTitle}</h2></div><div className="nl-bento">{features.map(([heading,body],index)=><article className={'nl-card '+['nl-specific','nl-simple','nl-control','nl-relevance','nl-languages','nl-workflow'][index]} key={heading}><h3>{heading}</h3><p>{body}</p><div className="nl-feature-scene nl-local-skeleton" aria-hidden="true"><div className="nl-feature-piece"><span className="nl-local-dot"/><Lines/></div><div className="nl-feature-piece"><Lines/></div></div></article>)}</div></section>
    <section className="nl-section nl-how" id="nl-how"><div className="nl-section-title"><span className="nl-tag">{ui.explore}</span><h2>{content.prepareTitle}</h2><p>{content.prepareIntro}</p></div><div className="nl-steps">{guide.steps.map((step,index)=><article className="nl-card" key={step}><span className="nl-tag">0{index+1}</span><h3>{step}</h3><div className="nl-step-visual nl-local-step" aria-hidden="true"><div className="nl-step-piece nl-local-sheet"><Lines/></div></div></article>)}</div></section>
    <section className="nl-section nl-seo-examples" id="nl-examples"><div className="nl-section-title"><span className="nl-tag">{ui.sample}</span><h2>{ui.sampleTitle}</h2></div><div className="nl-card nl-local-example"><p>{ui.sampleGreeting}</p><p>{ui.sampleBody}</p><p>{ui.sampleClosing}</p><Lines/></div></section>
    <section className="nl-section nl-template-section" id="nl-template"><div className="nl-section-title"><span className="nl-tag">{ui.draft}</span><h2>{content.reviewTitle}</h2><p>{content.review}</p></div><div className="nl-card nl-local-example" aria-hidden="true"><Lines/><Lines/><Lines/></div></section>
    <section className="nl-section nl-local-research"><div className="nl-section-title"><h2>{research.title}</h2></div><div className="nl-card nl-local-example">{research.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</div><div className="nl-local-tip-grid">{research.tips.map(([heading,body])=><article className="nl-card" key={heading}><h3>{heading}</h3><p>{body}</p></article>)}</div><p className="nl-local-sources">{research.sourceLabel}: {research.sources.map((source,index)=><span key={source.href}>{index>0?' · ':''}<a href={source.href} rel="noopener noreferrer" target="_blank">{source.name}</a></span>)}. {research.sourceNote}</p></section>
    <section className="nl-section nl-faq" id="nl-faq"><div className="nl-section-title"><span className="nl-tag">FAQ</span><h2>{ui.faq}</h2></div><div>{research.faqs.map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>
    <section className="nl-final"><span className="nl-tag">{ui.note}</span><h2>{content.reviewTitle}</h2><p>{content.review}</p><a href={start} className="nl-btn">{ui.start}</a></section>
  </div></main>;
}
