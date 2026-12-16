import type { Locale } from '@/types';
import { localizedPath } from '@/services/routing';
import { landingContent } from '@/services/landingContent';
import { landingResearch } from '@/services/landingResearch';

type MarketCopy = {
  label: string;
  platformTitle: string;
  platformIntro: string;
  source: { name: string; href: string };
  questionsTitle: string;
  portalAnswer: string;
};

const marketCopy: Record<Exclude<Locale, 'en'>, MarketCopy> = {
  es: {
    label: 'Candidaturas en España',
    platformTitle: '¿Presentas tu candidatura en un portal de empleo español?',
    platformIntro: 'El SEPE recomienda adaptar la carta a cada puesto y seguir el formato que pida la empresa. Comprueba si debes pegarla en un campo, adjuntarla o incluirla en el correo.',
    source: { name: 'SEPE · CV y carta de presentación en España', href: 'https://www.sepe.es/SiteSepe/contenidos/personas/encontrar_empleo/encontrar_empleo_europa/pdf/2025/CV-y-CARTAS-de-PRESENTACION/2025_CV_Carta_Espa-a.pdf' },
    questionsTitle: 'Preguntas sobre la candidatura',
    portalAnswer: 'Sí, después de revisar el texto y los requisitos de la oferta. Pégalo en el campo indicado o usa un archivo admitido y comprueba la vista previa. Crear una carta aquí no envía una candidatura al portal ni a la empresa.',
  },
  fr: {
    label: 'Candidatures en France',
    platformTitle: 'Vous postulez sur France Travail ou un autre site ?',
    platformIntro: 'France Travail conseille de relier la lettre à l’offre et de montrer ce que vous apportez au poste. Respectez toujours les consignes et la limite du formulaire utilisé.',
    source: { name: 'France Travail · Conseils pour la lettre de motivation', href: 'https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/cv-lettre-de-motivation-e-mail/10-astuces-pour-ecrire-votre-let.html' },
    questionsTitle: 'Questions sur la candidature',
    portalAnswer: 'Oui, après relecture et vérification des consignes de l’offre. Collez le texte dans le champ demandé ou utilisez un fichier accepté, puis vérifiez l’aperçu. Créer une lettre ici ne dépose aucune candidature auprès du site ou de l’employeur.',
  },
  nl: {
    label: 'Solliciteren in Nederland',
    platformTitle: 'Solliciteer je via een Nederlandse vacaturesite?',
    platformIntro: 'UWV raadt aan AI als hulpmiddel te gebruiken, zelf de regie te houden en de informatie in een motivatiebrief te controleren. Volg daarnaast de instructies in de vacature.',
    source: { name: 'UWV · Motivatiebrief maken met hulp van AI', href: 'https://www.uwv.nl/nl/ervaringsverhalen/motivatiebrief-maken-met-chatgpt' },
    questionsTitle: 'Vragen over je sollicitatie',
    portalAnswer: 'Ja, nadat je de tekst en vacature-eisen hebt gecontroleerd. Plak de brief in het gevraagde veld of gebruik een toegestaan bestand en bekijk de voorvertoning. Een brief hier maken verstuurt geen sollicitatie naar de vacaturesite of werkgever.',
  },
  pt: {
    label: 'Candidaturas no Brasil',
    platformTitle: 'Vai se candidatar por um portal de vagas no Brasil?',
    platformIntro: 'O Senac RJ recomenda destacar qualificações reais e adequar o currículo à vaga. Use a carta para explicar essa relação e confira o formato pedido pelo empregador.',
    source: { name: 'Senac RJ · Como se destacar em plataformas de vagas', href: 'https://www.rj.senac.br/noticias/mercado-de-trabalho/plataforma-vagas-de-emprego' },
    questionsTitle: 'Dúvidas sobre a candidatura',
    portalAnswer: 'Sim, depois de revisar o texto e os requisitos da vaga. Cole a carta no campo indicado ou use um arquivo aceito e confira a prévia. Criar uma carta aqui não envia a candidatura ao portal nem ao empregador.',
  },
  ru: {
    label: 'Отклик на вакансии в России',
    platformTitle: 'Откликаетесь через hh.ru или другую площадку?',
    platformIntro: 'В справке hh.ru описано, как добавить сопроводительное письмо к отклику. Проверьте, требуется ли оно в конкретной вакансии, и адаптируйте текст под работодателя.',
    source: { name: 'hh.ru · Сопроводительное письмо к отклику', href: 'https://feedback.hh.ru/knowledge-base/article/1846' },
    questionsTitle: 'Вопросы об отклике',
    portalAnswer: 'Да, после проверки текста и требований вакансии. Вставьте письмо в нужное поле или приложите файл допустимого формата, затем проверьте предварительный просмотр. Создание письма здесь не отправляет отклик на площадку или работодателю.',
  },
  ar: {
    label: 'التقديم في الأسواق الناطقة بالعربية',
    platformTitle: 'هل تتقدم عبر منصة وظائف ناطقة بالعربية؟',
    platformIntro: 'تختلف خطوات التقديم بين البلدان والمنصات. تنصح إرشادات بيت.كوم بتخصيص الخطاب لكل وظيفة وربط الخبرة بمتطلبات الإعلان. اتبع تعليمات صاحب العمل في كل طلب.',
    source: { name: 'بيت.كوم · دليل كتابة خطاب المقدمة', href: 'https://www.bayt.com/ar/blog/32439/خطاب-المقدمة-الذي-سوف-يساعدك-في-الحصول-على-وظيفة-في-2026/' },
    questionsTitle: 'أسئلة عن التقديم',
    portalAnswer: 'نعم، بعد مراجعة النص ومتطلبات الإعلان. ألصق الخطاب في الحقل المطلوب أو استخدم ملفًا مقبولًا، ثم تحقق من المعاينة. إنشاء الخطاب هنا لا يرسل طلبًا إلى منصة الوظائف أو صاحب العمل.',
  },
};

export default function LocalizedMarketSection({ locale }: { locale: Locale }) {
  if (locale === 'en') return null;
  const market = marketCopy[locale];
  const research = landingResearch(locale);
  const content = landingContent(locale);

  return <>
    <section className="nl-section nl-market-context" id="nl-market-context" aria-labelledby="nl-market-title">
      <div className="nl-section-title">
        <span className="nl-tag">{market.label}</span>
        <h2 id="nl-market-title">{research.title}</h2>
        <p className="nl-section-intro">{content.intro}</p>
      </div>
      <div className="nl-card nl-local-example nl-market-prose">
        {research.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <div className="nl-market-prep">
        <article className="nl-card">
          <h3>{content.prepareTitle}</h3>
          <p>{content.prepareIntro}</p>
          <ul>{content.checklist.map(item => <li key={item}>{item}</li>)}</ul>
        </article>
        <article className="nl-card">
          <h3>{content.reviewTitle}</h3>
          <p>{content.review}</p>
        </article>
      </div>
    </section>
    <section className="nl-section nl-market-platforms" aria-labelledby="nl-market-platforms-title">
      <div className="nl-section-title">
        <h2 id="nl-market-platforms-title">{market.platformTitle}</h2>
        <p className="nl-section-intro">{market.platformIntro}</p>
      </div>
      <div className="nl-local-tip-grid">
        {research.tips.map(([heading, body]) => <article className="nl-card" key={heading}><h3>{heading}</h3><p>{body}</p></article>)}
      </div>
      <p className="nl-local-sources">{research.sourceLabel}: <a href={market.source.href} target="_blank" rel="noopener noreferrer">{market.source.name}</a></p>
      <p className="nl-resource-links"><a href={localizedPath(locale, '/guides')}>{research.guidesLink}</a> · <a href={localizedPath(locale, '/compare')}>{research.compareLink}</a> · <a href={localizedPath(locale, '/blog')}>{research.blogLink}</a></p>
    </section>
    <section className="nl-section nl-faq nl-market-faq" aria-labelledby="nl-market-faq-title">
      <div className="nl-section-title"><h2 id="nl-market-faq-title">{market.questionsTitle}</h2></div>
      <div>{research.faqs.map(([question, answer], index) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{index === research.faqs.length - 1 ? market.portalAnswer : answer}</p></details>)}</div>
    </section>
  </>;
}
