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
};
