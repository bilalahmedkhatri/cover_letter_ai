/** A conversation-led introduction, with live text and a separate 3D illustration. */
import type { Locale } from '@/types';
import { localizedPath } from '@/services/routing';
import { translateLanding } from './translateLanding';
export default function ConversationSection({locale}:{locale:Locale}) {
  return translateLanding(
    <section className="nl-conversation" id="nl-conversation" aria-labelledby="nl-conversation-title">
      <div className="nl-conversation-dialogue">
        <div className="nl-conversation-bubble nl-conversation-question">
          <span className="nl-conversation-speaker">YOU</span>
          <p>I have the experience…<br />so why is my cover letter<br /><strong>so hard to write?</strong></p>
        </div>
        <div className="nl-conversation-bubble nl-conversation-answer">
          <span className="nl-conversation-speaker">A LITTLE HELP</span>
          <p>Start with what you’ve done.<br />Connect it to the role.<br />Then make the words <strong>yours.</strong></p>
        </div>
      </div>
      <figure className="nl-conversation-figure">
        <span className="nl-conversation-punctuation nl-conversation-uncertain" aria-hidden="true">?</span>
        <span className="nl-conversation-punctuation nl-conversation-idea" aria-hidden="true">!</span>
        <img src="/new-landing-page/conversation-scene.png" width="1536" height="1024" loading="lazy" decoding="async" alt="A thoughtful applicant and a reassuring companion discussing a letter beside an open laptop." />
      </figure>
      <div className="nl-conversation-copy">
        <h2 id="nl-conversation-title">You bring the experience.<br /><em>We help you find the words.</em></h2>
        <p>A first draft to work with. A final letter that feels like you.</p>
        <a className="nl-btn nl-conversation-action" href={localizedPath(locale,'/dashboard')}>Write my cover letter<span aria-hidden="true" className="nl-conversation-action-icon">Aa</span></a>
      </div>
    </section>
  ,locale);
}
