import type { Locale } from '../types';

type Content = { title: string; intro: string; cases: [string, string][]; toolsTitle: string; tools: [string, string][]; prepareTitle: string; prepareIntro: string; checklist: string[]; reviewTitle: string; review: string };
const content: Record<Locale, Content> = {
  en: {
    title: 'The right words for the opportunity in front of you.',
    intro: 'A useful letter connects what you have done with what the reader needs to know. Start with your real experience, add the details of the opportunity, and shape the draft into something you would actually send.',
    cases: [
      ['A cover letter that has a reason to exist', 'Introduce yourself to a hiring team, connect relevant experience to the role and explain why the opportunity interests you. Include a concrete achievement or project so your letter adds context to your resume.'],
      ["First job", "Use studies, projects, internships or volunteering to show what you actually did and how it relates to the role."],
      ["Career change", "Connect experience from your previous field to the new role. Explain your real reason for changing direction and use examples you can support."],
    ],
    toolsTitle: 'Build the draft around your details.',
    tools: [
      ['Bring your background', 'Enter your experience, skills and achievements. Use specific facts instead of generic claims about being passionate or hardworking.'],
      ['Choose tone and length', "Choose a professional tone and a length that follow the employer’s application instructions."],
      ['Keep control of the final wording', 'Edit the draft, remove anything that does not sound like you and copy or export the version you want to keep. Save important work to your account or export a copy.'],
    ],
    prepareTitle: 'A little context makes a better first draft.',
    prepareIntro: 'You do not need a perfect brief. These details give the generator a useful starting point:',
    checklist: ["The role, employer and key job requirements", 'Two or three relevant experiences or achievements', 'Who will read the letter and what you want them to do', 'The language, tone and approximate length you prefer'],
    reviewTitle: 'Your experience. Your final decision.',
    review: "AI can help organize a draft, but it cannot confirm your achievements or guarantee an interview or job offer. Check names, dates, job requirements and every factual claim. Read the letter aloud and make sure it represents you before sending it.",
  },
  ru: {
    title: 'Подходящие слова для вашей следующей возможности.',
    intro: "Хорошее сопроводительное письмо связывает ваш опыт с требованиями вакансии. Начните с реальных фактов и превратите черновик в письмо, которое готовы отправить.",
    cases: [
      ['Сопроводительное письмо с конкретным смыслом', 'Представьтесь работодателю, свяжите свой опыт с вакансией и объясните интерес к работе. Конкретный проект или достижение дополнит резюме, а не повторит его.'],
      ["Первая работа", "Расскажите об учёбе, проектах, стажировках или волонтёрстве. Покажите, что именно вы сделали и как это связано с вакансией."],
      ["Смена профессии", "Свяжите опыт из прежней сферы с новой должностью. Объясните реальную причину смены направления и приведите примеры, которые можете подтвердить."],
    ],
    toolsTitle: 'Черновик на основе ваших данных.',
    tools: [
      ['Добавьте свой опыт', 'Укажите навыки, проекты и достижения. Конкретные факты полезнее общих слов о трудолюбии и мотивации.'],
      ['Выберите тон и длину', "Выберите профессиональный стиль и объём письма с учётом требований работодателя."],
      ['Сохраните контроль над текстом', 'Отредактируйте черновик, уберите чуждые вам формулировки и скопируйте или экспортируйте результат. Черновики остаются в этом браузере; важные тексты сохраняйте отдельно.'],
    ],
    prepareTitle: 'Немного контекста улучшает первый черновик.',
    prepareIntro: 'Идеальное описание не требуется. Для начала полезно подготовить:',
    checklist: ["Должность, работодателя и главные требования вакансии", 'Два-три подходящих проекта или достижения', 'Адресата и желаемое действие', 'Предпочтительный язык, тон и длину'],
    reviewTitle: 'Ваш опыт. Ваше окончательное решение.',
    review: "ИИ помогает составить черновик, но не подтверждает достижения и не гарантирует собеседование или предложение работы. Проверьте имена, даты, требования вакансии и факты. Прочитайте письмо вслух и убедитесь, что оно представляет именно вас.",
  },
  es: {
    title: 'Las palabras adecuadas para tu próxima oportunidad.', intro: 'Conecta tu experiencia real con lo que necesita saber el lector. Añade los detalles de la oportunidad y revisa el borrador antes de enviarlo.',
    cases: [['Una presentación con contexto', 'Relaciona tus proyectos y logros con el puesto. Explica tu interés y complementa tu currículum con ejemplos concretos.'], ["Primer empleo", "Usa estudios, proyectos, prácticas o voluntariado para mostrar qué hiciste realmente y cómo se relaciona con el puesto."], ["Cambio de carrera", "Relaciona tu experiencia anterior con el nuevo puesto. Explica por qué cambias de trayectoria y usa ejemplos que puedas demostrar."]],
    toolsTitle: 'Un borrador basado en tus datos.', tools: [['Añade tu experiencia', 'Incluye habilidades, proyectos y logros concretos.'], ['Elige tono y longitud', "Elige un tono profesional y una extensión que respeten las instrucciones de la empresa."], ['Controla el texto final', 'Edita, copia o exporta tu borrador. Guarda aparte los textos importantes; los borradores permanecen en este navegador.']],
    prepareTitle: 'Un poco de contexto mejora el borrador.', prepareIntro: 'Prepara estos datos para empezar:', checklist: ["El puesto, la empresa y los requisitos principales de la oferta", 'Dos o tres experiencias relevantes', 'El destinatario y la acción deseada', 'El idioma, tono y longitud'], reviewTitle: 'Tu experiencia. Tu decisión final.', review: "Revisa nombres, fechas, requisitos de la oferta y afirmaciones. La IA ayuda a redactar, pero no garantiza entrevistas ni ofertas de empleo. Personaliza el texto antes de enviarlo.",
  },
  fr: {
    title: 'Les bons mots pour votre prochaine opportunité.', intro: 'Reliez votre expérience réelle aux attentes du lecteur. Ajoutez les détails de l’opportunité et révisez le brouillon avant de l’envoyer.',
    cases: [['Une lettre avec du contexte', 'Reliez vos projets et réalisations au poste. Expliquez votre intérêt et complétez votre CV avec des exemples concrets.'], ["Premier emploi", "Appuyez-vous sur vos études, projets, stages ou activités bénévoles pour montrer ce que vous avez fait et le lien avec le poste."], ["Reconversion", "Reliez votre expérience précédente au nouveau poste. Expliquez votre véritable raison de changer de voie et donnez des exemples vérifiables."]],
    toolsTitle: 'Un brouillon fondé sur vos informations.', tools: [['Ajoutez votre parcours', 'Indiquez des compétences, projets et réalisations précis.'], ['Choisissez le ton et la longueur', "Choisissez un ton professionnel et une longueur adaptés aux consignes de l’employeur."], ['Gardez la main sur le texte', 'Modifiez, copiez ou exportez votre brouillon. Les brouillons restent dans ce navigateur ; conservez les textes importants séparément.']],
    prepareTitle: 'Un peu de contexte améliore le brouillon.', prepareIntro: 'Préparez ces informations pour commencer :', checklist: ["Le poste, l’employeur et les principales exigences de l’offre", 'Deux ou trois expériences pertinentes', 'Le destinataire et l’action souhaitée', 'La langue, le ton et la longueur'], reviewTitle: 'Votre expérience. Votre décision finale.', review: "Vérifiez les noms, dates, exigences du poste et affirmations. L’IA aide à rédiger, sans garantir un entretien ni une offre d’emploi. Personnalisez le texte avant de l’envoyer.",
  },
  nl: {
    title: 'De juiste woorden voor je volgende kans.', intro: 'Verbind je echte ervaring met wat de lezer wil weten. Voeg de details van de kans toe en controleer het concept voor je het verstuurt.',
    cases: [['Een sollicitatiebrief met context', 'Verbind je projecten en resultaten met de functie. Leg je interesse uit en vul je cv aan met concrete voorbeelden.'], ["Eerste baan", "Gebruik studie, projecten, stages of vrijwilligerswerk om te laten zien wat je zelf hebt gedaan en hoe dat bij de functie past."], ["Carrièreswitch", "Verbind je ervaring uit een ander vakgebied met de nieuwe functie. Leg je echte motivatie uit en gebruik voorbeelden die je kunt onderbouwen."]],
    toolsTitle: 'Een concept op basis van jouw gegevens.', tools: [['Voeg je ervaring toe', 'Noem concrete vaardigheden, projecten en resultaten.'], ['Kies toon en lengte', "Kies een professionele toon en lengte die aansluiten bij de instructies van de werkgever."], ['Houd controle over de tekst', 'Bewerk, kopieer of exporteer je concept. Concepten blijven in deze browser; bewaar belangrijke teksten apart.']],
    prepareTitle: 'Een beetje context verbetert je concept.', prepareIntro: 'Verzamel deze gegevens om te beginnen:', checklist: ["De functie, werkgever en belangrijkste vacature-eisen", 'Twee of drie relevante ervaringen', 'De ontvanger en gewenste actie', 'De taal, toon en lengte'], reviewTitle: 'Jouw ervaring. Jouw beslissing.', review: "Controleer namen, datums, vacature-eisen en feiten. AI helpt bij schrijven, maar garandeert geen sollicitatiegesprek of baan. Maak de tekst persoonlijk voordat je hem verstuurt.",
  },
  pt: {
    title: 'As palavras certas para sua próxima oportunidade.', intro: 'Relacione sua experiência real com o que o leitor precisa saber. Adicione os detalhes da oportunidade e revise o rascunho antes de enviar.',
    cases: [['Uma carta com contexto', 'Relacione seus projetos e resultados com a vaga. Explique seu interesse e complemente o currículo com exemplos concretos.'], ["Primeiro emprego", "Use estudos, projetos, estágios ou voluntariado para mostrar o que você realmente fez e como isso se relaciona com a vaga."], ["Mudança de carreira", "Relacione sua experiência anterior ao novo cargo. Explique o motivo real da mudança e use exemplos que possa comprovar."]],
    toolsTitle: 'Um rascunho baseado nos seus dados.', tools: [['Adicione sua experiência', 'Inclua habilidades, projetos e resultados concretos.'], ['Escolha tom e tamanho', "Escolha um tom profissional e um tamanho de texto que sigam as instruções da empresa."], ['Controle o texto final', 'Edite, copie ou exporte o rascunho. Os rascunhos ficam neste navegador; guarde textos importantes separadamente.']],
    prepareTitle: 'Um pouco de contexto melhora o rascunho.', prepareIntro: 'Prepare estes dados para começar:', checklist: ["O cargo, a empresa e os principais requisitos da vaga", 'Duas ou três experiências relevantes', 'O destinatário e a ação desejada', 'O idioma, tom e tamanho'], reviewTitle: 'Sua experiência. Sua decisão final.', review: "Confira nomes, datas, requisitos da vaga e informações. A IA ajuda a escrever, mas não garante entrevistas nem ofertas de emprego. Personalize o texto antes de enviar.",
  },
  ar: {
    title: 'الكلمات المناسبة لفرصتك القادمة.', intro: 'اربط خبرتك الحقيقية بما يحتاج القارئ إلى معرفته. أضف تفاصيل الفرصة ثم راجع المسودة قبل إرسالها.',
    cases: [['خطاب تقديم له سياق واضح', 'اربط مشاريعك وإنجازاتك بالوظيفة. اشرح اهتمامك وأضف أمثلة محددة تكمل سيرتك الذاتية.'], ["أول وظيفة", "استخدم الدراسة أو المشاريع أو التدريب أو التطوع لتوضح ما أنجزته بنفسك وكيف يرتبط بالوظيفة."], ["تغيير المسار المهني", "اربط خبرتك في مجالك السابق بالوظيفة الجديدة. وضّح سبب انتقالك الحقيقي واستخدم أمثلة يمكنك إثباتها."]],
    toolsTitle: 'مسودة مبنية على معلوماتك.', tools: [['أضف خبرتك', 'اذكر مهارات ومشاريع وإنجازات محددة.'], ['اختر الأسلوب والطول', "اختر أسلوبًا مهنيًا وطولًا يناسبان تعليمات صاحب العمل."], ['تحكم في النص النهائي', 'عدّل المسودة وانسخها أو صدّرها. تبقى المسودات في هذا المتصفح؛ احتفظ بالنصوص المهمة منفصلة.']],
    prepareTitle: 'قليل من السياق يحسّن المسودة.', prepareIntro: 'جهّز هذه التفاصيل للبدء:', checklist: ["المسمى الوظيفي وصاحب العمل وأهم متطلبات الوظيفة", 'تجربتان أو ثلاث تجارب ذات صلة', 'المستلم والإجراء المطلوب', 'اللغة والأسلوب والطول'], reviewTitle: 'خبرتك. قرارك النهائي.', review: "راجع الأسماء والتواريخ ومتطلبات الوظيفة والمعلومات. يساعد الذكاء الاصطناعي في الصياغة ولا يضمن مقابلة عمل أو عرض وظيفة. عدّل النص ليعبّر عنك قبل إرساله.",
  },
};
export const landingContent = (locale: Locale) => content[locale];
