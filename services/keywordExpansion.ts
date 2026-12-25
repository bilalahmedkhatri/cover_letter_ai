import 'server-only';

type SupportingSection = {
  heading: string;
  paragraphs?: string[];
  example?: string[];
  items?: string[];
  links?: { href: string; label: string }[];
};

// Additive editorial copy, selected on the server for the exact URL and language.
// Published article records and existing localized copy remain authoritative.
export const keywordExpansion: Record<string, SupportingSection[]> = {
  '/ru': [{
    heading: 'Как составить сопроводительное письмо под конкретную вакансию?',
    paragraphs: ['Генератор сопроводительного письма использует сведения, которые вы добавляете: опыт из резюме, требования вакансии и причину интереса к работе. Выберите один подходящий проект, объясните свой вклад и после создания черновика проверьте, понятна ли работодателю связь с его задачами.'],
  }],
  '/en': [{
    heading: 'Can I use this for a job application letter?',
    paragraphs: ['Yes. This AI letter generator focuses on cover letters for job applications. Give it your resume and the vacancy details, then check that the draft explains your interest and supports a relevant skill with your own experience. As a job letter generator, it provides a starting point that you review and adapt for each employer.'],
  }],
  '/pt': [{
    heading: 'Como usar um gerador de carta de apresentação para uma vaga?',
    paragraphs: ['Comece pelo seu currículo e pelos requisitos da vaga. Escolha uma experiência relevante e explique o que você fez, sem acrescentar resultados que não possa comprovar. Depois de gerar o rascunho, confira o nome da empresa, ajuste o tom e revise a relação entre suas habilidades e o trabalho anunciado.'],
  }],
  '/es': [{
    heading: '¿Cómo usar la IA para redactar cartas de presentación?',
    paragraphs: ['Este generador de cartas está orientado a candidaturas de empleo. Aporta tu currículum y la oferta, selecciona una experiencia relacionada con el puesto y revisa cada afirmación del borrador. Personaliza el motivo por el que te interesa la empresa y sigue sus instrucciones de envío.'],
  }],
  '/nl': [{
    heading: 'Hoe kun je een brief opstellen met AI voor sollicitaties?',
    paragraphs: ['Begin met je cv en de vacature. Kies een ervaring die bij een belangrijke taak past en beschrijf wat je zelf hebt gedaan. Controleer daarna het concept op feiten, toon en de naam van de werkgever. Pas de sollicitatiebrief aan zodat je eigen motivatie duidelijk blijft.'],
  }],
  '/ru/guides': [
    {
      heading: 'Пример сопроводительного письма для отклика на вакансию',
      paragraphs: ['Сопроводительное письмо объясняет, почему ваш опыт подходит для конкретной работы, а не пересказывает всё резюме. Ниже — вымышленный образец сопроводительного письма для начинающего специалиста поддержки. Это пример написания сопроводительного письма, а не готовая биография: замените каждую деталь своими фактами.'],
      example: ['Уважаемая команда по подбору персонала!', 'Меня заинтересовала вакансия младшего специалиста поддержки в [компании]. Мне близка задача помогать людям разбираться в вопросах и находить понятное решение.', 'В учебном проекте я собирал вопросы участников, уточнял недостающие сведения и вёл общий список ответов. Этот опыт поможет мне внимательно разбирать обращения и передавать коллегам полную информацию.', 'Мне интересна ваша работа над [проверенная особенность компании]. Буду рад обсудить, как мои навыки пригодятся вашей команде. Спасибо за рассмотрение заявки.', 'С уважением, [Ваше имя]'],
    },
    {
      heading: 'Как выглядит сопроводительное письмо в разных ситуациях?',
      paragraphs: ['Примеры сопроводительных писем полезны, когда показывают, что именно нужно изменить под вакансию. Сохраните приветствие, название должности, один факт о своём опыте и вежливое завершение. В образце выше вклад кандидата — сбор вопросов и уточнение сведений: это конкретнее, чем неподтверждённое «умею общаться с людьми».'],
      items: ['Для стажировки: «На курсе [название] я выполнял [реальная задача]. Хочу применить этот опыт в задачах стажировки, связанных с [требование вакансии]».', 'При смене профессии: «В работе [прежняя роль] я занимался [реальное действие]. Этот навык связан с задачей [требование новой роли], поэтому хочу развиваться в этом направлении».'],
    },
    {
      heading: 'Как написать хорошее письмо по образцу?',
      paragraphs: ['Пример хорошего сопроводительного письма помогает выбрать структуру, но не заменяет ваши факты. Если вы ищете идеальное сопроводительное письмо, начните с соответствия вакансии: универсального текста для всех работодателей нет. Проверьте должность, собственный вклад, причину интереса, обращение и подпись. Не переносите в свою заявку вымышленные достижения.'],
      links: [{ href: '/ru/blog/как-написать-сопроводительное-письмо-которое-заметят-практическое-ру', label: 'Как написать сопроводительное письмо: структура и проверка' }],
    },
    {
      heading: 'Нужен cover letter на русском?',
      paragraphs: ['В контексте вакансии cover letter — это сопроводительное письмо. Пример на русском выше показывает короткое обращение, связь опыта с задачами и завершение. Если работодатель просит другой язык, подготовьте отдельную версию и проверьте смысл, а не только дословный перевод.'],
    },
  ],
  '/es/guides': [{
    heading: 'Cómo elegir la despedida formal de una carta de presentación',
    paragraphs: ['Cierra con un agradecimiento y una frase que encaje con el resto de la carta. Estos tres ejemplos permiten expresar interés sin dar por hecha una entrevista:'],
    items: ['«Gracias por considerar mi candidatura. Quedo a su disposición para ampliar la información. Atentamente, [nombre]».', '«Agradezco su tiempo y la atención prestada. Reciba un cordial saludo, [nombre]».', '«Me gustaría conversar sobre cómo podría contribuir al equipo. Muchas gracias por su consideración. Saludos cordiales, [nombre]».'],
  }],
  '/en/features': [{
    heading: 'Using an AI letter writer for a job application',
    paragraphs: ['Use this AI letter writer online to draft a cover letter: start with your background and a vacancy, choose a tone and review the draft. Use AI to help write a letter that connects one real experience to the employer’s requirements, then make the final wording your own.', 'When choosing a letter writer online, check whether it supports your actual task. An artificial intelligence letter generator can suggest wording, but you remain responsible for the names, qualifications and achievements in your application. Read each sentence and remove claims you cannot support.'],
  }],
  '/pt/compare': [{
    heading: 'Como avaliar ferramentas online para criar cartas de apresentação?',
    paragraphs: ['Compare a relação do rascunho com a vaga, as opções de idioma, a possibilidade de editar o texto e as condições de uso. Teste a clareza com uma experiência real e confira se o resultado mantém seus fatos. Antes de usar qualquer ferramenta, consulte os requisitos de conta, os limites e os preços publicados pelo próprio serviço; uma tabela de comparação não confirma acesso gratuito ou período de teste.'],
  }],
  '/ru/blog/как-написать-сопроводительное-письмо-которое-заметят-практическое-ру': [
    {
      heading: 'Что такое сопроводительное письмо и чем оно отличается от резюме?',
      paragraphs: ['Если вы впервые встречаете этот термин и хотите понять, что значит сопроводительное письмо, представьте короткое обращение к работодателю по поводу конкретной вакансии. Резюме перечисляет опыт, а письмо объясняет, какой его фрагмент полезен для этой работы и почему она вам интересна.'],
    },
    {
      heading: 'Как составить сопроводительное письмо без общих фраз?',
      paragraphs: ['Решая, что написать в сопроводительном письме, сопоставьте одну задачу работодателя со своим действием. Вместо «я ответственный» напишите, например: «В учебном проекте я фиксировал вопросы команды и проверял, что по каждому назначен следующий шаг». Пример вымышленный: используйте только собственный опыт.', 'Хорошее сопроводительное письмо позволяет понять ваш вклад. Если вы разбираетесь, как правильно написать сопроводительное письмо, сначала проверьте факты, затем логику: должность, причина интереса, пример и завершение. Это важнее сложных оборотов.'],
    },
    {
      heading: 'Как заполнить сопроводительное письмо по шаблону?',
      paragraphs: ['Замените все поля в скобках, укажите точную должность и название компании. Чтобы понять, как пишется сопроводительное письмо для новой ситуации, не копируйте чужую биографию: сохраните структуру и заново подберите доказательство навыка.', 'Если вы ещё решаете, как писать сопроводительное письмо, прочитайте его как работодатель: понятно ли, зачем вы обращаетесь и что умеете? Именно это проверяют, когда обсуждают, что пишут в сопроводительном письме. Удалите повторы, проверьте подпись и способ отправки.'],
    },
  ],
  '/en/blog/job-application-email-examples-in-canada-templates-and-tips': [{
    heading: 'A sample application email you can adapt',
    paragraphs: ['Use this brief message when the employer requests a separate resume and cover letter. It is a fill-in template, so keep the attachment sentence only if those files are included. When you send an email to apply for a job, the subject and opening should identify the same vacancy.'],
    example: ['Subject: Application for [role] — [your name]', 'Dear [hiring manager or hiring team],', 'I am applying for [role and reference number]. My experience in [real activity] relates to your requirement for [relevant task]. I have attached my resume and cover letter as requested.', 'Thank you for considering my application. I would welcome the opportunity to discuss my experience.', 'Kind regards, [your name and contact details]'],
  }],
  '/en/blog/cover-letter-examples-for-college-students-in-canada-5-samples': [{
    heading: 'Student cover letter template for your own experience',
    paragraphs: ['This sample cover letter for students uses placeholders rather than invented employment. Choose coursework, volunteering or a project you actually completed, then match it to the Canadian employer’s posting. Treat this student cover letter sample as a structure to adapt.'],
    example: ['Dear [hiring manager or hiring team],', 'I am a [course] student at [college] applying for [role] at [employer]. I am interested in [specific task from the posting] because [your reason].', 'During [real project or activity], I [your action]. This relates to your need for [requirement] because [explain the connection].', 'I would welcome the opportunity to discuss how I could contribute to your team. Thank you for your consideration.', 'Sincerely, [your name]'],
    items: ['Label a class project as coursework and volunteering as volunteering.', 'Check the employer, job reference and location against the posting.', 'Remove every placeholder and any claim you cannot explain in an interview.'],
  }],
  '/ru/blog/как-написать-деловое-письмо-нейросетью-онлайн': [{
    heading: 'Как использовать ИИ для деловых писем: пример проверки',
    paragraphs: ['Нейросеть для написания деловых писем полезно оценивать по тому, сохраняет ли она цель обращения и исходные факты. Если вы хотите написать деловое письмо с помощью ИИ, сначала зафиксируйте адресата, просьбу и следующий шаг, а затем сравните черновик с этими данными.', 'Выбирая искусственный интеллект для написания деловых писем, проверьте, не превратилась ли просьба в обещание или обязательство. Нейросеть для деловых писем может предложить формулировку, но окончательный смысл должен подтвердить отправитель. Это общий способ работы с текстом; публичный сценарий AILetterGen предназначен для сопроводительных писем к вакансиям.'],
    example: ['Вымышленный пример: «Добрый день, [имя]. Предлагаю перенести встречу с [исходная дата] на [новая дата и время]. Пожалуйста, подтвердите, удобно ли вам это время. Спасибо, [имя отправителя]».'],
    items: ['Обе даты совпадают с согласованными сведениями.', 'В письме предлагается перенос, а не объявляется подтверждённое решение.', 'Текст не содержит выдуманной причины переноса или обещаний от имени адресата.'],
  }],
  '/ru/blog/генератор-писем-ии-деловое-официальное-2027': [{
    heading: 'Как выбрать генератор писем онлайн под свою задачу?',
    paragraphs: ['Прежде чем сгенерировать письмо, определите его тип: отклик на вакансию, запрос информации или официальное обращение. От этого зависят структура, тон и порядок проверки. Возможность составить письмо онлайн сама по себе не означает, что сервис учитывает правила вашей организации.', 'Чтобы написать письмо с помощью ИИ, подготовьте обезличенные факты и одну понятную просьбу. Если хотите написать письмо онлайн, сначала замените личные сведения условными обозначениями. Верните реальные данные после проверки текста в документе, доступ к которому контролируете вы.', 'Написание письма с помощью ИИ онлайн удобно начинать с простого плана: адресат, повод, факты, ожидаемый ответ. Просьба к нейросети составить письмо должна содержать эти сведения. После генерации проверьте, сохранились ли смысл, даты и условия из исходного плана.'],
  }],
  '/en/blog/short-cover-letter-examples-and-editing-checklist-for-2026': [{
    heading: 'AI letter editor or manual review: what should you check?',
    paragraphs: ['If your starting point is “make my letter better”, name the problem first: an unsupported claim, repeated sentence or unclear connection to the job. An AI letter editor may suggest a rewrite, but a smoother sentence still needs a fact check. In AILetterGen, you can review and edit the generated cover-letter draft yourself; this guide does not promise a separate automatic editing service.', 'For a fictional example, replace “I am excellent at communication” with “In our class project, I recorded questions after each meeting and shared agreed next steps.” Use that wording only if it describes your own work. The useful change is evidence, not a stronger adjective.'],
  }],
  '/en/blog/how-to-find-jobs-in-canada-a-practical-job-finder-guide': [{
    heading: 'How to find a job in Canada and prepare the application',
    paragraphs: ['Once you identify a suitable posting, make a short application checklist: the employer’s instructions, a tailored resume, a cover letter if requested and the correct submission method. Keep a copy of the posting so you can check names, reference numbers and required documents before sending.'],
    links: [{href:'/en/blog/job-application-email-examples-in-canada-templates-and-tips',label:'Job application email examples for Canadian employers'}, {href:'/en/blog/cover-letter-examples-for-college-students-in-canada-5-samples',label:'Cover letter examples for college students in Canada'}],
  }],
};
