import 'server-only';
import { keywordExpansion } from '@/services/keywordExpansion';

export default function SupportingCopy({ path, variant = 'marketing' }: {
  path: string; variant?: 'landing' | 'marketing' | 'article';
}) {
  const sections = keywordExpansion[path];
  if (!sections) return null;
  const article = variant === 'article';
  return <div data-supporting-copy className={article ? 'mt-10 space-y-8' : variant === 'landing' ? 'nl-section space-y-6' : 'space-y-6'}>
    {sections.map(section => <section key={section.heading} className={article ? 'space-y-4' : 'nl-card mp-note'}>
      <h2 className={article ? 'text-2xl font-semibold leading-8' : undefined}>{section.heading}</h2>
      {section.paragraphs?.map(paragraph => <p key={paragraph} className={article ? 'leading-8 text-text-secondary' : undefined}>{paragraph}</p>)}
      {section.example && <blockquote className="space-y-3 border-l-2 border-border pl-5">{section.example.map(line => <p key={line}>{line}</p>)}</blockquote>}
      {section.items && <ul className="list-disc space-y-2 pl-5">{section.items.map(item => <li key={item}>{item}</li>)}</ul>}
      {section.links?.map(link => <p key={link.href}><a className="underline underline-offset-4" href={link.href}>{link.label}</a></p>)}
    </section>)}
  </div>;
}
