import type { Locale } from '../types';
import { translations, type TranslationKeys } from './translations';
import { localizedPath, localeCodes, siteOrigin, canonicalLocale, type Page } from './routing';
import { resourceMetadata, type ResourcePage } from './resourceCopy';
import { pricingLabel } from './pricingCopy';
import { businessLetterCopy } from './businessLetterCopy.mjs';
import { blogCopy, findBlogPost } from './blogContent.mjs';

const titles: Partial<Record<Page, TranslationKeys>> = {
  '/': 'titleHome', '/dashboard': 'titleDashboard', '/about': 'titleAbout',
  '/privacy': 'titlePrivacy', '/terms': 'titleTerms', '/404': 'title404', '/login': 'titleDashboard', '/account': 'titleDashboard',
};
const descriptions: Record<Locale, string[]> = {
  en: [
    "Create a tailored cover letter from your experience and a job description. Choose your language and tone, then review and edit the draft before applying.",
    "Write and revise a job cover letter using your experience, resume and vacancy details. Check every claim before sending.",
    "Learn how AILetterGen helps you draft job cover letters from your experience and why every AI-generated claim needs your review.",
    'Read the AI Letter Generator privacy policy, including information processing, third-party services and contact details.',
    'Read the terms for using AI Letter Generator, including user responsibilities and the limitations of AI-generated drafts.',
  ],
  ru: [
    "Создайте сопроводительное письмо на основе своего опыта и вакансии. Выберите язык и стиль, затем проверьте и отредактируйте черновик.",
    "Подготовьте сопроводительное письмо с учётом опыта, резюме и требований вакансии. Проверьте каждый факт перед отправкой.",
    "Узнайте, как AILetterGen помогает готовить сопроводительные письма и почему каждое утверждение в черновике нужно проверить.",
    'Ознакомьтесь с политикой конфиденциальности AI Letter Generator: обработка информации, сторонние сервисы и контактные данные.',
    'Ознакомьтесь с условиями использования AI Letter Generator, обязанностями пользователей и ограничениями текстов, созданных ИИ.',
  ],
  es: [
    "Crea una carta de presentación adaptada a tu experiencia y a la oferta. Elige idioma y tono, y revisa el borrador antes de enviarlo.",
    "Redacta y revisa una carta de presentación con tu experiencia, currículum y los detalles de la oferta. Comprueba cada dato.",
    "Descubre cómo AILetterGen ayuda a preparar cartas de presentación y por qué debes revisar cada afirmación del borrador.",
    'Lee la política de privacidad de AI Letter Generator: tratamiento de información, servicios de terceros y datos de contacto.',
    'Consulta las condiciones de AI Letter Generator, las responsabilidades del usuario y las limitaciones de los borradores creados con IA.',
  ],
  fr: [
    "Créez une lettre de motivation adaptée à votre expérience et à l’offre. Choisissez la langue et le ton, puis relisez le brouillon.",
    "Rédigez et révisez une lettre de motivation avec votre expérience, votre CV et les détails du poste. Vérifiez chaque affirmation.",
    "Découvrez comment AILetterGen aide à rédiger des lettres de motivation et pourquoi chaque affirmation doit être vérifiée.",
    'Consultez la politique de confidentialité d’AI Letter Generator : traitement des informations, services tiers et coordonnées.',
    'Consultez les conditions d’AI Letter Generator, les responsabilités des utilisateurs et les limites des brouillons générés par IA.',
  ],
  nl: [
    "Maak een sollicitatiebrief op basis van je ervaring en de vacature. Kies taal en toon en controleer het concept voordat je solliciteert.",
    "Schrijf en verbeter een sollicitatiebrief met je ervaring, cv en vacaturegegevens. Controleer elke bewering voor verzending.",
    "Ontdek hoe AILetterGen helpt bij sollicitatiebrieven en waarom je elke bewering in het concept moet controleren.",
    'Lees het privacybeleid van AI Letter Generator over informatieverwerking, diensten van derden en contactgegevens.',
    'Lees de gebruiksvoorwaarden van AI Letter Generator, gebruikersverantwoordelijkheden en beperkingen van AI-concepten.',
  ],
  pt: [
    "Crie uma carta de apresentação adaptada à sua experiência e à vaga. Escolha idioma e tom e revise o rascunho antes de enviar.",
    "Escreva e revise uma carta de apresentação com sua experiência, currículo e detalhes da vaga. Confira cada afirmação.",
    "Saiba como o AILetterGen ajuda a criar cartas de apresentação e por que cada afirmação do rascunho deve ser conferida.",
    'Leia a política de privacidade do AI Letter Generator: processamento de informações, serviços de terceiros e contatos.',
    'Leia os termos do AI Letter Generator, as responsabilidades dos usuários e as limitações dos rascunhos gerados por IA.',
  ],
  ar: [
    "أنشئ خطاب تقديم مخصصًا لخبرتك ومتطلبات الوظيفة. اختر اللغة والأسلوب ثم راجع المسودة وعدّلها قبل التقديم.",
    "اكتب خطاب تقديم وراجعه باستخدام خبرتك وسيرتك الذاتية وتفاصيل الوظيفة. تحقق من كل ادعاء قبل الإرسال.",
    "تعرّف كيف يساعدك AILetterGen في إعداد خطاب التقديم ولماذا يجب مراجعة كل معلومة في المسودة.",
    'اطّلع على سياسة خصوصية AI Letter Generator، بما فيها معالجة المعلومات وخدمات الجهات الخارجية وبيانات الاتصال.',
    'اطّلع على شروط استخدام AI Letter Generator ومسؤوليات المستخدمين وحدود المسودات المنشأة بالذكاء الاصطناعي.',
  ],
};
const pages = ['/', '/dashboard', '/about', '/privacy', '/terms'];
export const socialImage = {url: siteOrigin + '/opengraph-image', width:1200, height:630, alt:"AILetterGen — AI cover letter generator for job applications"};
const ogLocales: Record<Locale, string> = { en: 'en_US', ru: 'ru_RU', es: 'es_ES', fr: 'fr_FR', nl: 'nl_NL', pt: 'pt_BR', ar: 'ar_AR' };
export const legalLanguageNotice: Record<Locale, string> = {
  en: 'This policy is currently available in English.',
  ru: 'Текст этой политики пока доступен только на английском языке.',
  es: 'El texto de esta política está disponible actualmente en inglés.',
  fr: 'Le texte de cette politique est actuellement disponible en anglais.',
  nl: 'De tekst van dit beleid is momenteel beschikbaar in het Engels.',
  pt: 'O texto desta política está atualmente disponível em inglês.',
  ar: 'نص هذه السياسة متاح حاليًا باللغة الإنجليزية.',
};

// Terms and blog article bodies remain English; privacy content is localized.
export function alternateLocales(page: Page): Locale[] {
  if (page.startsWith('/blog/')) return []; // Article bodies currently remain English.
  if (['/login','/account'].includes(page) || page.startsWith('/dashboard')) return [];
  if (['/pricing', '/features'].includes(page)) return ['en', 'ru'];
  return page === '/terms' || page === '/guest-post' ? [] : localeCodes;
}
export function getMetadata(locale: Locale, page: Page) {
  const resource = ['/features', '/guides', '/compare'].includes(page) ? resourceMetadata(locale, page as ResourcePage) : null;
  const business = page === '/' ? businessLetterCopy[locale] : null;
  const post = page.startsWith('/blog/') ? findBlogPost(page.slice(6)) : null;
  const blog = page === '/guest-post' ? { title: 'Write for Us — Guest Post Guidelines | ailettergen', description: 'Pitch an original article about cover letters, job applications and responsible AI writing. Read our guest post guidelines and contact the AILetterGen editorial team.' } : page === '/blog' ? { title: `${blogCopy[locale].label} | ailettergen`, description: blogCopy[locale].intro } : post ? { title: `${post.title} | ailettergen`, description: post.intro } : null;
  return {
    title: page.startsWith('/dashboard') ? `${locale==='ru'?'Ваш кабинет':'Your dashboard'} | AI Letter Generator` : ['/login','/account'].includes(page) ? `${locale === 'ru' ? (page === '/login' ? 'Войти' : 'Ваш кабинет') : (page === '/login' ? 'Sign in' : 'Your account')} | AI Letter Generator` : blog?.title ?? resource?.title ?? (page === '/pricing' ? `${pricingLabel[locale]} | AI Letter Generator` : translations[locale][titles[page as keyof typeof titles]]),
    description: blog?.description ?? business?.description ?? resource?.description ?? (page === '/pricing' ? (locale === 'ru' ? "Сравните планируемые цены и лимиты Starter, Plus и Pro для сопроводительных писем. Оплата пока недоступна; текущий доступ проверяйте в аккаунте." : "Compare planned Starter, Plus and Pro cover-letter allowances and prices. Paid checkout is not available yet; check your account for current access.") : descriptions[locale][pages.indexOf(page)] || translations[locale].title404),
    canonical: siteOrigin + localizedPath(canonicalLocale(locale,page), page),
    ogLocale: ogLocales[canonicalLocale(locale,page)],
  };
}
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]!));
}
export function metadataHtml(locale: Locale, page: Page): string {
  const meta = getMetadata(locale, page);
  return `<title>${escapeHtml(meta.title)}</title>
<meta name="description" content="${escapeHtml(meta.description)}">
<meta name="robots" content="${page.startsWith('/dashboard') || ['/404','/login','/account'].includes(page) ? 'noindex,follow' : 'index,follow'}">
${page === '/404' ? '' : `<link rel="canonical" href="${meta.canonical}">`}
${page === '/404' ? '' : alternateLocales(page).map(code => `<link rel="alternate" hreflang="${code}" href="${siteOrigin + localizedPath(code, page)}">`).join('\n')}
${page === '/404' || alternateLocales(page).length === 0 ? '' : `<link rel="alternate" hreflang="x-default" href="${siteOrigin + localizedPath('en', page)}">`}
<meta property="og:site_name" content="AI Letter Generator">
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(meta.title)}">
<meta property="og:description" content="${escapeHtml(meta.description)}">
<meta property="og:url" content="${meta.canonical}">
<meta property="og:locale" content="${meta.ogLocale}">
<meta property="og:image" content="${socialImage.url}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escapeHtml(socialImage.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${socialImage.url}">
<meta name="twitter:image:alt" content="${escapeHtml(socialImage.alt)}">
<meta name="twitter:title" content="${escapeHtml(meta.title)}">
<meta name="twitter:description" content="${escapeHtml(meta.description)}">`;
}
export function updateMetadata(locale: Locale, page: Page): void {
  const meta = getMetadata(locale, page);
  document.title = meta.title;
  const setMeta = (attribute: 'name' | 'property', key: string, value: string) => {
    let element = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, key); document.head.append(element); }
    element.content = value;
  };
  setMeta('name', 'description', meta.description);
  setMeta('name', 'robots', page.startsWith('/dashboard') || ['/404','/login','/account'].includes(page) ? 'noindex,follow' : 'index,follow');
  setMeta('property', 'og:title', meta.title);
  setMeta('property', 'og:description', meta.description);
  setMeta('property', 'og:locale', meta.ogLocale);
  setMeta('name', 'twitter:title', meta.title);
  setMeta('name', 'twitter:description', meta.description);
  setMeta('property','og:image',socialImage.url);
  setMeta('name','twitter:card','summary_large_image');
  setMeta('name','twitter:image',socialImage.url);
}
