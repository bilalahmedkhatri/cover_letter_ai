import { billingPlans, billingPeriodDays } from '../../services/billingPlans.mjs';
import { pricingCopy } from '../../services/pricingCopy';
import { localizedPath } from '../../services/routing';
import type { Locale } from '../../types';
import LandingMotion from '../../app/new-landing-page/LandingMotion';
import '../../app/new-landing-page/new-landing.css';
import '../../app/new-landing-page/marketing-pages.css';

const other={
  es:{heading:'Planes para tus próximas solicitudes.',intro:'Elige cuánto apoyo necesitas para redactar tus cartas de presentación. Comprueba la disponibilidad en tu cuenta antes de comprar.',audiences:['Para una lista breve de solicitudes.','Para una búsqueda activa.','Para muchas solicitudes.'],standard:'cartas estándar',premium:'cartas prémium',upTo:'Hasta',or:'o',wallet:'Las cartas estándar y prémium comparten un mismo límite. Los máximos indicados son alternativas, no cantidades que se suman.',statusTitle:'Tu plan',faq:'Antes de elegir un plan',days:'días',questions:[['¿Puedo comprar aquí?','No. Comprueba la disponibilidad en tu cuenta. Esta página no procesa pagos.'],['¿Se suman los límites?','No. Las cartas estándar y prémium comparten el límite del plan.'],['¿Garantiza un empleo?','No. Los planes ofrecen borradores, no garantizan entrevistas ni ofertas.']]},
  fr:{heading:'Des formules pour vos prochaines candidatures.',intro:'Choisissez l’aide dont vous avez besoin pour vos lettres de motivation. Vérifiez la disponibilité dans votre compte avant tout achat.',audiences:['Pour quelques candidatures.','Pour une recherche active.','Pour de nombreuses candidatures.'],standard:'lettres standard',premium:'lettres premium',upTo:'Jusqu’à',or:'ou',wallet:'Les lettres standard et premium utilisent un même quota. Les maximums indiqués sont des alternatives et ne s’additionnent pas.',statusTitle:'Votre formule',faq:'Avant de choisir',days:'jours',questions:[['Puis-je acheter ici ?','Non. Vérifiez la disponibilité dans votre compte. Cette page ne traite aucun paiement.'],['Les limites s’additionnent-elles ?','Non. Les lettres standard et premium partagent le quota.'],['Un emploi est-il garanti ?','Non. Les formules fournissent des brouillons, sans garantir un entretien ni une offre.']]},
  nl:{heading:'Abonnementen voor je volgende sollicitaties.',intro:'Kies hoeveel hulp je wilt bij je sollicitatiebrieven. Controleer vóór aankoop de beschikbaarheid in je account.',audiences:['Voor een korte lijst sollicitaties.','Voor actief solliciteren.','Voor veel sollicitaties.'],standard:'standaardbrieven',premium:'premiumbrieven',upTo:'Tot',or:'of',wallet:'Standaard- en premiumbrieven delen één tegoed. De genoemde maxima zijn alternatieven en tellen niet bij elkaar op.',statusTitle:'Je abonnement',faq:'Voordat je kiest',days:'dagen',questions:[['Kan ik hier betalen?','Nee. Controleer de beschikbaarheid in je account. Deze pagina verwerkt geen betalingen.'],['Tellen de limieten bij elkaar op?','Nee. Standaard- en premiumbrieven delen hetzelfde tegoed.'],['Is een baan gegarandeerd?','Nee. Een abonnement biedt concepten, geen garantie op een gesprek of baan.']]},
  pt:{heading:'Planos para as suas próximas candidaturas.',intro:'Escolha o apoio necessário para escrever cartas de apresentação. Confira a disponibilidade na sua conta antes de comprar.',audiences:['Para uma lista curta de candidaturas.','Para uma procura ativa de emprego.','Para muitas candidaturas.'],standard:'cartas padrão',premium:'cartas premium',upTo:'Até',or:'ou',wallet:'As cartas padrão e premium usam o mesmo limite. Os máximos apresentados são alternativas e não se somam.',statusTitle:'O seu plano',faq:'Antes de escolher',days:'dias',questions:[['Posso comprar aqui?','Não. Confira a disponibilidade na sua conta. Esta página não processa pagamentos.'],['Os limites somam-se?','Não. As cartas padrão e premium partilham o mesmo limite.'],['Há garantia de emprego?','Não. Os planos oferecem rascunhos, sem garantir entrevistas ou ofertas.']]},
  ar:{heading:'خطط لطلبات العمل القادمة.',intro:'اختر مقدار المساعدة في كتابة رسائل التغطية. تحقق من التوفر في حسابك قبل الشراء.',audiences:['لقائمة قصيرة من الطلبات.','للبحث النشط عن عمل.','لعدد كبير من الطلبات.'],standard:'رسالة عادية',premium:'رسالة مميزة',upTo:'حتى',or:'أو',wallet:'تستخدم الرسائل العادية والمميزة الحد نفسه في الخطة. الحدود القصوى بدائل ولا تُجمع معًا.',statusTitle:'خطتك',faq:'قبل اختيار الخطة',days:'يومًا',questions:[['هل يمكنني الشراء هنا؟','لا. تحقق من التوفر في حسابك. لا تعالج هذه الصفحة المدفوعات.'],['هل تُجمع الحدود؟','لا. تشترك الرسائل العادية والمميزة في الحد نفسه.'],['هل الوظيفة مضمونة؟','لا. توفر الخطط مسودات، ولا تضمن مقابلة أو عرض عمل.']]},
};
const freeAllowance: Record<Locale, string> = {
  en:'Free accounts include 5 standard generations per week, resetting every Monday at 00:00 UTC.',
  ru:'Бесплатный аккаунт включает 5 стандартных генераций в неделю. Лимит обновляется каждый понедельник в 00:00 UTC.',
  es:'Las cuentas gratuitas incluyen 5 generaciones estándar por semana. El límite se restablece cada lunes a las 00:00 UTC.',
  fr:'Les comptes gratuits incluent 5 générations standard par semaine. Le quota se renouvelle chaque lundi à 00:00 UTC.',
  pt:'As contas gratuitas incluem 5 gerações padrão por semana. O limite é renovado toda segunda-feira às 00:00 UTC.',
  nl:'Gratis accounts bevatten 5 standaardgeneraties per week. Het tegoed wordt elke maandag om 00:00 UTC vernieuwd.',
  ar:'تتضمن الحسابات المجانية 5 عمليات إنشاء قياسية أسبوعياً. يتجدد الحد كل يوم اثنين الساعة 00:00 بالتوقيت العالمي المنسق.',
};
export default function LocalizedPricing({locale}:{locale:Locale}) {
  const c=pricingCopy(locale);
  const translated=locale==='en'||locale==='ru'?null:other[locale];
  const questions=translated?.questions ?? (locale==='ru' ? [
    ['Можно ли купить тариф на этой странице?','Нет. Проверьте доступность тарифа в личном кабинете. Эта страница не принимает оплату.'],
    ['Как работает общий лимит?','Стандартные и премиальные письма используют один лимит тарифа. Указанные максимумы не суммируются.'],
    ['Гарантирует ли тариф трудоустройство?','Нет. Тарифы дают лимит для черновиков, но не гарантируют собеседование или работу.'],
  ] : [
    ['Can I buy a plan on this page?','No. Check availability in your account. This page does not process payments.'],
    ['How does the shared allowance work?','Standard and premium letters use one plan allowance. The listed maximums are alternatives.'],
    ['Does a plan guarantee a hiring result?','No. Plans provide writing allowances; they do not guarantee an interview or job offer.'],
  ]);
  const label=(key:'heading'|'intro'|'standard'|'premium'|'upTo'|'or'|'wallet'|'statusTitle'|'faq')=>translated?.[key]??c[key];
  return <div className="nl" id="nl-top" lang={locale} dir={locale==='ar'?'rtl':'ltr'}><LandingMotion/><main className="mp-content"><div className="mp-hero"><h1>{label('heading')}</h1><p>{label('intro')}</p><p>{freeAllowance[locale]}</p></div>
    <div className="mp-plans">{Object.values(billingPlans).map((plan:any,index)=><article className={'nl-card mp-plan '+(plan.id==='plus'?'mp-plan-featured':'')} key={plan.id}><span className="mp-plan-label">{plan.name}</span><h2>${plan.price}<span> / {billingPeriodDays} {translated?.days??(locale==='ru'?'дней':'days')}</span></h2><p>{translated?.audiences[index]??c.audiences[index]}</p><ul><li>{label('upTo')} {plan.standardLetters} {label('standard')}</li><li>{label('or')} {label('upTo')} {plan.premiumLetters} {label('premium')}</li><li>{label('wallet')}</li></ul><a className="nl-btn" href={localizedPath(locale,'/account')}>{label('statusTitle')}</a></article>)}</div>
    <section className="nl-card mp-note"><h2>{translated?.faq??c.categoryUsage}</h2><p>{label('wallet')}</p></section><section className="mp-faq"><h2>{label('faq')}</h2>{questions.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</section>
  </main></div>;
}
