import type { LegalBlock } from './legalContent';

/* Traduceri RU și EN ale politicilor scrise de avocat (privacy + cookies), făcute 2026-11-17 de Claude,
   fidel textului românesc, FĂRĂ verificare juridică. Pe pagină apare o notă care spune că, la diferențe,
   prevalează versiunea în română. Structura blocurilor e identică cu cea din legalContent.ts
   (aceleași secțiuni, în aceeași ordine): dacă avocatul modifică textul românesc, se modifică și aici. */

const PHONE = '+373 62 167 165';

/* ══════════════════════════ PRIVACY · RU ══════════════════════════ */

export const PRIVACY_BODY_RU: LegalBlock[] = [
  { type: 'p', text: '«NOMA DESIGN» S.R.L.' },

  { type: 'h2', text: '1. Общая информация' },
  { type: 'p', text: 'Настоящая Политика конфиденциальности описывает, как «NOMA DESIGN» S.R.L. собирает, использует, хранит и защищает персональные данные лиц, которые посещают сайт www.noma.md, запрашивают информацию об оказываемых услугах, запрашивают предложение, записываются на организуемые курсы или взаимодействуют с обществом через его каналы связи.' },
  { type: 'p', text: '«NOMA DESIGN» S.R.L. (далее «NOMA» или «Оператор»), IDNO 1026023147756, юридический адрес: мун. Кишинэу, ул. Георге Асаки 79/2, оф. 20, Республика Молдова, является оператором персональных данных, обрабатываемых в целях, описанных в настоящей политике.' },
  { type: 'p', text: 'По любым вопросам или запросам, касающимся обработки персональных данных, вы можете связаться с нами:' },
  { type: 'ul', items: ['E-mail: office@noma.md', `Телефон: ${PHONE}`, 'Адрес: мун. Кишинэу, ул. Георге Асаки 79/2, оф. 20.'] },
  { type: 'p', text: 'Обработка персональных данных осуществляется в соответствии с Законом № 195/2024 о защите персональных данных и иными применимыми нормативными актами.' },

  { type: 'h2', text: '2. Какие категории персональных данных мы обрабатываем' },
  { type: 'p', text: 'В зависимости от вашего взаимодействия с NOMA мы можем обрабатывать следующие категории данных:' },
  { type: 'h3', text: 'a) Данные, предоставляемые через форму обратной связи:' },
  { type: 'ul', items: ['фамилия и имя;', 'адрес электронной почты;', 'номер телефона;', 'содержание отправленного сообщения;', 'услуга, пакет или курс, по которому вы запрашиваете информацию;', 'фотографии или другие файлы, прикреплённые к форме.'] },
  { type: 'h3', text: 'b) Данные, связанные с договорными отношениями:' },
  { type: 'ul', items: ['идентификационные и контактные данные;', 'данные, необходимые для составления и исполнения договоров;', 'информация о запрошенном проекте и его характеристиках;', 'информация о выставлении счетов и осуществлении платежей;', 'переписка и документы, относящиеся к сотрудничеству.'] },
  { type: 'h3', text: 'c) Данные, связанные с записью на курсы:' },
  { type: 'ul', items: ['идентификационные и контактные данные;', 'информация о записи и участии;', 'данные о платежах;', 'сообщения и материалы, передаваемые в рамках курса.'] },
  { type: 'h3', text: 'd) Данные, собираемые автоматически через сайт:' },
  { type: 'ul', items: ['IP-адрес;', 'информация об устройстве и браузере;', 'дата и время посещения сайта;', 'посещённые страницы;', 'информация о взаимодействии с сайтом, если было дано согласие на использование аналитических инструментов.'] },
  { type: 'h3', text: 'e) Данные, полученные через каналы связи:' },
  { type: 'p', text: 'Если вы связываетесь с нами через WhatsApp, Viber, Telegram, Instagram, Facebook или другие каналы связи, мы можем обрабатывать имя пользователя, номер телефона, адрес электронной почты, содержание сообщений и другую информацию, которую вы добровольно нам передаёте.' },
  { type: 'p', text: 'Как правило, мы не запрашиваем специальные категории персональных данных. Просим не передавать такие данные, если это не является строго необходимым и отсутствует правовое основание для их обработки.' },

  { type: 'h2', text: '3. Цели и правовые основания обработки' },
  { type: 'p', text: 'Персональные данные обрабатываются только в определённых, явных и законных целях, а именно:' },
  {
    type: 'table',
    head: ['Цель обработки', 'Правовое основание: Закон № 195/2024'],
    rows: [
      ['Рассмотрение запросов и подготовка предложений', 'ст. 6 ч. (1) п. b)'],
      ['Назначение консультаций и общение с потенциальными клиентами', 'ст. 6 ч. (1) п. b)'],
      ['Заключение и исполнение договоров', 'ст. 6 ч. (1) п. b)'],
      ['Организация и проведение курсов', 'ст. 6 ч. (1) п. b)'],
      ['Выполнение бухгалтерских и налоговых обязанностей', 'ст. 6 ч. (1) п. c)'],
      ['Обеспечение безопасности и работоспособности сайта', 'ст. 6 ч. (1) п. f), в зависимости от случая'],
      ['Анализ трафика и способов использования сайта с помощью Google Analytics', 'ст. 6 ч. (1) п. a), на основании согласия'],
    ],
  },
  { type: 'p', text: 'При обработке, основанной на законном интересе, NOMA обеспечит, чтобы её интересы не преобладали над основными правами и свободами субъектов данных.' },
  { type: 'p', text: 'Согласие, когда оно является применимым правовым основанием, должно быть свободно выражено, конкретно, информированно и недвусмысленно. Оно может быть отозвано в любой момент, без ущерба для законности обработки, осуществлённой до отзыва.' },

  { type: 'h2', text: '4. Обязательный или добровольный характер предоставления данных' },
  { type: 'p', text: 'Предоставление данных, запрашиваемых в формах обратной связи, как правило, является добровольным. Однако некоторая информация, например имя, номер телефона или адрес электронной почты, может быть необходима для того, чтобы мы могли ответить на ваш запрос.' },
  { type: 'p', text: 'Если вы не предоставите строго необходимые данные, мы можем быть не в состоянии рассмотреть запрос, направить вам предложение или начать сотрудничество.' },

  { type: 'h2', text: '5. Получатели персональных данных' },
  { type: 'p', text: 'Доступ к персональным данным в пределах полномочий и необходимости могут иметь:' },
  { type: 'ul', items: ['уполномоченные сотрудники и сотрудничающие лица NOMA;', 'поставщики услуг хостинга и технического обслуживания сайта;', 'поставщики услуг передачи и управления электронными сообщениями;', 'поставщики услуг веб-аналитики, при наличии согласия;', 'поставщики платформ связи, используемых в отношениях с клиентами и слушателями курсов;', 'поставщики бухгалтерских, юридических и иных профессиональных услуг, в необходимой мере;', 'органы публичной власти, в случаях, предусмотренных законом.'] },
  { type: 'p', text: 'NOMA не продаёт персональные данные третьим лицам. Поставщики, обрабатывающие данные от имени NOMA, будут привлекаться на условиях применимого законодательства о защите персональных данных, в том числе с установлением обязательств по конфиденциальности и безопасности.' },

  { type: 'h2', text: '6. Передача данных за пределы Республики Молдова' },
  { type: 'p', text: 'Поскольку некоторые технологические услуги, используемые для работы сайта и общения с пользователями, могут предоставляться международными компаниями, персональные данные могут обрабатываться или передаваться за пределы Республики Молдова.' },
  { type: 'p', text: 'Любая такая передача будет осуществляться с соблюдением условий, предусмотренных Законом № 195/2024, в том числе при наличии решения об адекватности уровня защиты или при использовании соответствующих гарантий, предусмотренных законом. Субъекты данных могут запросить дополнительную информацию о международных передачах и применяемых гарантиях.' },

  { type: 'h2', text: '7. Срок хранения данных' },
  { type: 'p', text: 'NOMA хранит персональные данные только в течение срока, необходимого для достижения целей, для которых они были собраны, или в течение срока, установленного законом.' },
  { type: 'p', text: 'Как правило, применяются следующие критерии:' },
  { type: 'ul', items: ['Запросы на предложение и консультацию, не приведшие к заключению договора: до 12 месяцев с момента последнего значимого сообщения;', 'Данные, связанные с договорными отношениями: на период исполнения договора и затем в течение 3 лет с момента прекращения договорных отношений;', 'Бухгалтерские и налоговые документы: в течение срока, предусмотренного бухгалтерским и налоговым законодательством;', 'Данные об участии в курсах: на период проведения курса и затем в необходимой мере для исполнения договорных и законных обязательств;', 'Данные, используемые для коммерческих сообщений: до отзыва согласия или реализации права на возражение, в зависимости от случая;', 'Данные, собранные через Google Analytics: в соответствии со сроком хранения, настроенным в данном сервисе, и информацией из Политики использования cookie.'] },
  { type: 'p', text: 'По истечении применимых сроков данные будут удалены или обезличены, за исключением случаев, когда их хранение необходимо в силу законного обязательства либо для защиты права в суде.' },

  { type: 'h2', text: '8. Права субъектов данных' },
  { type: 'p', text: 'В условиях и пределах, предусмотренных Законом № 195/2024, вы имеете следующие права:' },
  { type: 'ul', items: ['право быть информированным об обработке данных;', 'право доступа к персональным данным;', 'право на исправление неточных или неполных данных;', 'право на удаление данных, в условиях, предусмотренных законом;', 'право на ограничение обработки;', 'право на переносимость данных, при соблюдении законных условий;', 'право возражать против обработки, в случаях, предусмотренных законом;', 'право отозвать согласие, когда обработка основана на нём;', 'право не подвергаться решению, основанному исключительно на автоматизированной обработке, включая профилирование, в условиях, предусмотренных законом;', 'право подать жалобу в Национальный центр по защите персональных данных Республики Молдова.'] },
  { type: 'p', text: 'Для реализации прав вы можете направить нам запрос по адресу office@noma.md. NOMA рассмотрит запрос и сообщит ответ в срок, предусмотренный применимым законодательством, как правило, в течение одного месяца со дня получения заявления. В случаях, предусмотренных законом, срок может быть продлён.' },
  { type: 'p', text: 'В целях защиты данных NOMA может запросить разумную дополнительную информацию для проверки личности заявителя. Если вы считаете, что ваши права не были соблюдены, вы вправе подать жалобу в Национальный центр по защите персональных данных Республики Молдова.' },
  { type: 'p', text: 'Контактные данные Национального центра по защите персональных данных: мун. Кишинэу, ул. Сергея Лазо, 48, тел.: (022) 820 801, e-mail: centru@datepersonale.md, сайт: datepersonale.md' },

  { type: 'h2', text: '9. Безопасность данных' },
  { type: 'p', text: 'NOMA применяет надлежащие технические и организационные меры для защиты персональных данных от несанкционированного доступа, утраты, уничтожения, изменения или несанкционированного раскрытия.' },
  { type: 'p', text: 'Эти меры включают, в зависимости от случая, контроль доступа к данным, защиту учётных записей и информационных систем, управление правами доступа сотрудников и сотрудничающих лиц, а также меры безопасности, применяемые поставщиками услуг.' },
  { type: 'p', text: 'В случае инцидента безопасности, затрагивающего персональные данные, NOMA будет действовать в соответствии с обязанностями по уведомлению и информированию, предусмотренными применимым законодательством.' },

  { type: 'h2', text: '10. Файлы cookie и аналогичные технологии' },
  { type: 'p', text: 'Сайт www.noma.md использует файлы cookie и аналогичные технологии для обеспечения его работы, запоминания предпочтений пользователей и, при наличии согласия, анализа трафика и взаимодействия с сайтом.' },
  { type: 'p', text: 'Подробная информация о категориях cookie, целях их использования и способах управления согласием доступна в Политике использования cookie, опубликованной отдельно на сайте.' },

  { type: 'h2', text: '11. Общение через внешние платформы' },
  { type: 'p', text: 'Если вы решите общаться с NOMA через WhatsApp, Viber, Telegram, Instagram, Facebook или другие внешние платформы, обработка некоторых данных может также регулироваться политиками конфиденциальности соответствующих поставщиков. NOMA не контролирует полностью то, как эти платформы обрабатывают данные пользователей, и рекомендует ознакомиться с их собственными политиками.' },

  { type: 'h2', text: '12. Изменение политики' },
  { type: 'p', text: 'NOMA оставляет за собой право обновлять настоящую Политику конфиденциальности при изменениях законодательства, технологий или процессов, влияющих на обработку персональных данных.' },
  { type: 'p', text: 'Обновлённая версия будет опубликована на сайте www.noma.md вместе с датой последнего изменения.' },

  { type: 'p', text: '«NOMA DESIGN» S.R.L.' },
  { type: 'p', text: `office@noma.md\n${PHONE}` },
];

/* ══════════════════════════ PRIVACY · EN ══════════════════════════ */

export const PRIVACY_BODY_EN: LegalBlock[] = [
  { type: 'p', text: '“NOMA DESIGN” S.R.L.' },

  { type: 'h2', text: '1. General information' },
  { type: 'p', text: 'This Privacy Policy describes how “NOMA DESIGN” S.R.L. collects, uses, stores and protects the personal data of people who visit the website www.noma.md, ask for information about the services offered, request a quote, enroll in the courses we organize or interact with the company through its communication channels.' },
  { type: 'p', text: '“NOMA DESIGN” S.R.L. (hereinafter “NOMA” or the “Controller”), IDNO 1026023147756, with its registered office in Chisinau, 79/2 Gheorghe Asachi St., office 20, Republic of Moldova, is the controller of the personal data processed for the purposes described in this policy.' },
  { type: 'p', text: 'For any questions or requests regarding the processing of personal data, you can contact us at:' },
  { type: 'ul', items: ['E-mail: office@noma.md', `Phone: ${PHONE}`, 'Address: Chisinau, 79/2 Gheorghe Asachi St., office 20.'] },
  { type: 'p', text: 'Personal data is processed in accordance with Law no. 195/2024 on the protection of personal data and other applicable legislation.' },

  { type: 'h2', text: '2. What categories of personal data we process' },
  { type: 'p', text: 'Depending on how you interact with NOMA, we may process the following categories of data:' },
  { type: 'h3', text: 'a) Data provided through the contact form:' },
  { type: 'ul', items: ['first and last name;', 'e-mail address;', 'phone number;', 'the content of the message sent;', 'the service, package or course you are asking about;', 'photos or other files attached to the form.'] },
  { type: 'h3', text: 'b) Data related to the contractual relationship:' },
  { type: 'ul', items: ['identification and contact data;', 'data needed to draw up and perform contracts;', 'information about the requested project and its characteristics;', 'information about invoicing and payments;', 'correspondence and documents related to the collaboration.'] },
  { type: 'h3', text: 'c) Data related to course enrollment:' },
  { type: 'ul', items: ['identification and contact data;', 'information about enrollment and participation;', 'payment data;', 'communications and materials exchanged during the course.'] },
  { type: 'h3', text: 'd) Data collected automatically through the website:' },
  { type: 'ul', items: ['IP address;', 'information about the device and browser;', 'date and time of access to the website;', 'pages visited;', 'information about interaction with the website, where consent has been given for analytics tools.'] },
  { type: 'h3', text: 'e) Data obtained through communication channels:' },
  { type: 'p', text: 'If you contact us through WhatsApp, Viber, Telegram, Instagram, Facebook or other communication channels, we may process your username, phone number, e-mail address, the content of messages and other information you voluntarily send us.' },
  { type: 'p', text: 'We do not usually ask for special categories of personal data. Please do not send such data unless it is strictly necessary and there is a legal basis for processing it.' },

  { type: 'h2', text: '3. Purposes and legal bases of processing' },
  { type: 'p', text: 'Personal data is processed only for specified, explicit and legitimate purposes, as follows:' },
  {
    type: 'table',
    head: ['Purpose of processing', 'Legal basis: Law no. 195/2024'],
    rows: [
      ['Examining requests and providing quotes', 'Art. 6 para. (1) let. b)'],
      ['Scheduling consultations and communicating with potential clients', 'Art. 6 para. (1) let. b)'],
      ['Concluding and performing contracts', 'Art. 6 para. (1) let. b)'],
      ['Organizing and running courses', 'Art. 6 para. (1) let. b)'],
      ['Complying with accounting and tax obligations', 'Art. 6 para. (1) let. c)'],
      ['Ensuring the security and operation of the website', 'Art. 6 para. (1) let. f), as the case may be'],
      ['Analyzing traffic and how the website is used through Google Analytics', 'Art. 6 para. (1) let. a), based on consent'],
    ],
  },
  { type: 'p', text: 'Where processing is based on legitimate interest, NOMA will ensure that its interests do not override the fundamental rights and freedoms of the data subjects.' },
  { type: 'p', text: 'Consent, when it is the applicable legal basis, must be freely given, specific, informed and unambiguous. It can be withdrawn at any time, without affecting the lawfulness of the processing carried out before the withdrawal.' },

  { type: 'h2', text: '4. Whether providing data is mandatory or optional' },
  { type: 'p', text: 'Providing the data requested through the contact forms is, in general, voluntary. However, certain information, such as your name, phone number or e-mail address, may be needed for us to be able to reply to your request.' },
  { type: 'p', text: 'If you do not provide the strictly necessary data, we may not be able to examine your request, send you a quote or start a collaboration.' },

  { type: 'h2', text: '5. Recipients of personal data' },
  { type: 'p', text: 'Personal data may be accessed, within the limits of their duties and needs, by:' },
  { type: 'ul', items: ['NOMA’s authorized staff and collaborators;', 'providers of website hosting and maintenance services;', 'providers of services for sending and managing electronic messages;', 'providers of web traffic analytics services, where consent has been given;', 'providers of the communication platforms used with clients and course participants;', 'providers of accounting, legal and other professional services, to the extent necessary;', 'public authorities, in the cases provided by law.'] },
  { type: 'p', text: 'NOMA does not sell personal data to third parties. Providers that process data on NOMA’s behalf will be engaged under the conditions of the applicable personal data protection legislation, including by setting confidentiality and security obligations.' },

  { type: 'h2', text: '6. Transfer of data outside the Republic of Moldova' },
  { type: 'p', text: 'Because some of the technology services used to run the website and communicate with users may be provided by international companies, personal data may be processed or transferred outside the Republic of Moldova.' },
  { type: 'p', text: 'Any such transfer will be carried out in compliance with the conditions set out in Law no. 195/2024, including through an adequacy decision on the level of protection or by using the appropriate safeguards provided by law. Data subjects can request additional information about international transfers and the safeguards applied.' },

  { type: 'h2', text: '7. Data retention period' },
  { type: 'p', text: 'NOMA keeps personal data only for the period needed to fulfill the purposes for which it was collected or for the period required by legal obligations.' },
  { type: 'p', text: 'In principle, the following criteria apply:' },
  { type: 'ul', items: ['Quote and consultation requests that do not lead to a contract: up to 12 months from the last relevant communication;', 'Data related to contractual relationships: for the duration of the contract and afterwards for 3 years from the end of the contractual relationship;', 'Accounting and tax documents: for the period set by accounting and tax legislation;', 'Data on participation in courses: for the duration of the course and afterwards, as far as needed to manage contractual and legal obligations;', 'Data used for commercial communications: until consent is withdrawn or the right to object is exercised, as the case may be;', 'Data collected through Google Analytics: according to the retention period configured in that service and the information in the Cookie Policy.'] },
  { type: 'p', text: 'When the applicable periods expire, the data will be deleted or anonymized, except where keeping it is necessary under a legal obligation or to defend a right in court.' },

  { type: 'h2', text: '8. Rights of data subjects' },
  { type: 'p', text: 'Under the conditions and within the limits set by Law no. 195/2024, you have the following rights:' },
  { type: 'ul', items: ['the right to be informed about the processing of data;', 'the right of access to personal data;', 'the right to rectification of inaccurate or incomplete data;', 'the right to erasure of data, under the conditions of the law;', 'the right to restriction of processing;', 'the right to data portability, when the legal conditions are met;', 'the right to object to processing, in the cases provided by law;', 'the right to withdraw consent, when the processing is based on it;', 'the right not to be subject to a decision based solely on automated processing, including profiling, under the conditions of the law;', 'the right to lodge a complaint with the National Center for Personal Data Protection of the Republic of Moldova.'] },
  { type: 'p', text: 'To exercise your rights, you can send us a request at office@noma.md. NOMA will examine the request and give its answer within the period set by the applicable legislation, as a rule within one month of receiving the request. In the cases provided by law, the period may be extended.' },
  { type: 'p', text: 'To protect the data, NOMA may ask for reasonable additional information to verify the identity of the requester. If you believe your rights have not been respected, you have the right to lodge a complaint with the National Center for Personal Data Protection of the Republic of Moldova.' },
  { type: 'p', text: 'Contact details of the National Center for Personal Data Protection: Chisinau, 48 Serghei Lazo St., tel: (022) 820 801, e-mail: centru@datepersonale.md, web: datepersonale.md' },

  { type: 'h2', text: '9. Data security' },
  { type: 'p', text: 'NOMA applies appropriate technical and organizational measures to protect personal data against unauthorized access, loss, destruction, alteration or unauthorized disclosure.' },
  { type: 'p', text: 'These measures include, as the case may be, controlling access to data, protecting accounts and IT systems, managing the access rights of staff and collaborators, and security measures applied by service providers.' },
  { type: 'p', text: 'If a security incident affecting personal data occurs, NOMA will act in accordance with the notification and information obligations set by the applicable legislation.' },

  { type: 'h2', text: '10. Cookies and similar technologies' },
  { type: 'p', text: 'The website www.noma.md uses cookies and similar technologies to ensure that it works, to remember user preferences and, where consent has been given, to analyze traffic and interaction with the website.' },
  { type: 'p', text: 'Detailed information about the categories of cookies, the purposes they are used for and how to manage consent is available in the Cookie Policy, published separately on the website.' },

  { type: 'h2', text: '11. Communication through external platforms' },
  { type: 'p', text: 'If you choose to communicate with NOMA through WhatsApp, Viber, Telegram, Instagram, Facebook or other external platforms, the processing of certain data may also be subject to the privacy policies of those providers. NOMA does not fully control how these platforms process users’ data and recommends reading their own policies.' },

  { type: 'h2', text: '12. Changes to the policy' },
  { type: 'p', text: 'NOMA reserves the right to update this Privacy Policy when legislative, technological or operational changes affect how personal data is processed.' },
  { type: 'p', text: 'The updated version will be published on the website www.noma.md, together with the date of the last change.' },

  { type: 'p', text: '“NOMA DESIGN” S.R.L.' },
  { type: 'p', text: `office@noma.md\n${PHONE}` },
];

/* ══════════════════════════ COOKIES · RU ══════════════════════════ */

export const COOKIES_BODY_RU: LegalBlock[] = [
  { type: 'p', text: '«NOMA DESIGN» S.R.L.' },

  { type: 'h2', text: '1. Что такое файлы cookie?' },
  { type: 'p', text: 'Файлы cookie — это небольшие файлы, состоящие из букв и цифр, которые сохраняются на устройстве пользователя при посещении сайта. Они позволяют распознавать устройство при последующих посещениях, запоминать некоторые предпочтения и обеспечивать правильную работу сайта. Помимо cookie, сайт может использовать аналогичные технологии, такие как локальное хранилище в браузере (local storage) или онлайн-идентификаторы.' },

  { type: 'h2', text: '2. Кто использует файлы cookie?' },
  { type: 'p', text: 'Сайт www.noma.md администрируется «NOMA DESIGN» S.R.L., IDNO 1026023147756, юридический адрес: мун. Кишинэу, ул. Георге Асаки 79/2, оф. 20, Республика Молдова.' },
  { type: 'p', text: 'По вопросам использования cookie вы можете связаться с нами:' },
  { type: 'ul', items: ['E-mail: office@noma.md', `Телефон: ${PHONE}`] },

  { type: 'h2', text: '3. Какие категории cookie мы используем?' },
  { type: 'p', text: 'В зависимости от цели использования файлы cookie можно разделить на следующие категории:' },
  { type: 'h3', text: '3.1. Строго необходимые cookie' },
  { type: 'p', text: 'Эти cookie необходимы для технической работы сайта и предоставления услуг, запрошенных пользователем. Они могут обеспечивать:' },
  { type: 'ul', items: ['работу и безопасность сайта;', 'запоминание предпочтений в отношении использования cookie;', 'сохранение выбранного языка;', 'работу форм и других технических элементов.'] },
  { type: 'p', text: 'Строго необходимые cookie не требуют согласия пользователя, если они используются исключительно для необходимых технических целей.' },
  { type: 'p', text: 'На дату последнего обновления сайт не размещает строго необходимые cookie. Для тех же технических целей он использует локальное хранилище браузера, технологию, аналогичную cookie, в котором хранятся следующие записи:' },
  {
    type: 'table',
    head: ['Название', 'Тип', 'Цель', 'Срок'],
    rows: [
      ['noma-analytics-consent', 'Локальное хранилище', 'Запоминание выбора, сделанного в баннере cookie (принято или отклонено)', 'До удаления пользователем'],
      ['noma-lang', 'Локальное хранилище', 'Сохранение выбранного языка', 'До удаления пользователем'],
      ['noma:leave', 'Хранилище сеанса', 'Запоминание страницы и позиции, с которой пользователь ушёл, чтобы вернуться в то же место', 'До закрытия вкладки'],
      ['noma:origin', 'Хранилище сеанса', 'Запоминание страницы, с которой был открыт проект, для кнопки возврата', 'До закрытия вкладки'],
      ['noma:list-return', 'Хранилище сеанса', 'Запоминание проекта, открытого из списка, чтобы вернуться к той же карточке', 'До закрытия вкладки'],
    ],
  },
  { type: 'h3', text: '3.2. Аналитические cookie и cookie производительности' },
  { type: 'p', text: 'С согласия пользователя «NOMA DESIGN» S.R.L. использует Google Analytics, чтобы анализировать, как посетители взаимодействуют с сайтом.' },
  { type: 'p', text: 'Этот инструмент позволяет получать статистическую информацию о:' },
  { type: 'ul', items: ['количестве посетителей;', 'источниках, откуда приходят посетители;', 'посещённых страницах;', 'продолжительности и частоте посещений;', 'взаимодействии с элементами сайта;', 'использовании форм и обращении к каналам связи.'] },
  { type: 'p', text: 'С помощью Google Analytics не предполагается прямой сбор имени, адреса электронной почты, номера телефона или содержания сообщений, отправленных через форму обратной связи.' },
  { type: 'p', text: 'Аналитические cookie активируются только после выражения согласия через баннер cookie.' },
  { type: 'h3', text: '3.3. Маркетинговые и рекламные cookie' },
  { type: 'p', text: 'В настоящее время «NOMA DESIGN» S.R.L. не использует маркетинговые или рекламные cookie для профилирования пользователей и показа персонализированной рекламы через сайт. В случае внедрения таких инструментов политика будет обновлена, а согласие пользователей будет запрошено до их активации.' },

  { type: 'h2', text: '4. Cookie, используемые Google Analytics' },
  { type: 'p', text: 'В рамках инструмента Google Analytics могут использоваться следующие cookie:' },
  {
    type: 'table',
    head: ['Название', 'Назначение', 'Указанный срок'],
    rows: [
      ['_ga', 'Различение пользователей в статистических целях', 'До 2 лет'],
      ['_ga_LS3F3W1WJY', 'Сохранение информации о сеансе и измерение взаимодействий', 'До 2 лет'],
    ],
  },
  { type: 'p', text: 'Фактический срок может зависеть от настройки сервиса и параметров браузера пользователя.' },
  { type: 'p', text: 'Google Analytics предоставляется компанией Google LLC и/или её аффилированными лицами в соответствии с условиями, применимыми к сервису. Дополнительную информацию о том, как Google использует данные, можно найти в документации и политике конфиденциальности Google.' },

  { type: 'h2', text: '5. Cookie и ресурсы, предоставляемые третьими лицами' },
  { type: 'p', text: 'Сайт может использовать услуги третьих лиц, необходимые для его работы и улучшения. Среди них могут быть:' },
  { type: 'ul', items: ['Vercel — поставщик услуг хостинга и технической инфраструктуры;', 'Google Analytics — инструмент анализа трафика, активируемый только после получения согласия;', 'Google Fonts — сервис, используемый для загрузки шрифтов сайта.'] },
  { type: 'p', text: 'Страница noma.md/curs показывает виртуальный тур, предоставляемый Kuula (kuula.co). При загрузке тура поставщик размещает следующий cookie:' },
  {
    type: 'table',
    head: ['Название', 'Поставщик', 'Цель', 'Указанный срок'],
    rows: [
      ['AWSALBCORS', 'kuula.co', 'Распределение запросов между серверами поставщика виртуального тура', '7 дней'],
    ],
  },
  { type: 'p', text: 'Загрузка некоторых внешних ресурсов может приводить к передаче определённой технической информации, например IP-адреса, соответствующим поставщикам, даже если это не cookie. Обработка данных сторонними поставщиками регулируется также их собственными политиками конфиденциальности и условиями использования.' },

  { type: 'h2', text: '6. Как выразить или отозвать согласие?' },
  { type: 'p', text: 'При первом посещении сайта пользователю показывается баннер, с помощью которого он может принять или отклонить использование cookie, не являющихся строго необходимыми. Пользователь имеет возможность:' },
  { type: 'ul', items: ['принять использование аналитических cookie;', 'отказаться от cookie, не являющихся строго необходимыми;', 'впоследствии изменить свои предпочтения.'] },
  { type: 'p', text: 'Отказ от аналитических cookie не влияет на доступ к основному содержимому и функциям сайта. Согласие можно отозвать или изменить в любой момент, воспользовавшись опцией «Настройки cookie» внизу сайта. Отзыв согласия не влияет на законность использования cookie до момента отзыва.' },

  { type: 'h2', text: '7. Управление cookie через браузер' },
  { type: 'p', text: 'Помимо инструмента управления, доступного на сайте, пользователи могут настроить браузер так, чтобы блокировать или удалять cookie. Инструкции по управлению cookie можно найти в разделе справки используемого браузера.' },
  { type: 'p', text: 'Отключение некоторых cookie может повлиять на работу отдельных компонентов сайта.' },

  { type: 'h2', text: '8. Срок хранения' },
  { type: 'p', text: 'Файлы cookie хранятся на устройстве пользователя в течение срока, установленного для каждого cookie, или до их удаления пользователем. Агрегированная статистическая информация, собранная с помощью сервиса Google Analytics, хранится на серверах Google в течение 14 месяцев, после чего автоматически удаляется.' },

  { type: 'h2', text: '9. Заключительные положения' },
  { type: 'p', text: '«NOMA DESIGN» S.R.L. может изменять настоящую Политику использования cookie в случае смены используемых технологий, внедрения новых услуг или изменения применимой нормативной базы.' },
  { type: 'p', text: 'Обновлённая версия будет опубликована на сайте www.noma.md.' },
  { type: 'p', text: 'Для получения дополнительной информации о том, как мы защищаем персональные данные, и о ваших правах (право доступа, удаления, ограничения и т. д.), пожалуйста, ознакомьтесь с Политикой конфиденциальности, опубликованной на сайте www.noma.md.' },

  { type: 'p', text: 'NOMA DESIGN S.R.L.' },
  { type: 'p', text: `office@noma.md\n${PHONE}` },
];

/* ══════════════════════════ COOKIES · EN ══════════════════════════ */

export const COOKIES_BODY_EN: LegalBlock[] = [
  { type: 'p', text: '“NOMA DESIGN” S.R.L.' },

  { type: 'h2', text: '1. What are cookies?' },
  { type: 'p', text: 'Cookies are small files made up of letters and numbers that are stored on the user’s device when they visit a website. They allow the device to be recognized on later visits, certain preferences to be remembered and the website to work properly. Besides cookies, the website may use similar technologies, such as local storage in the browser or online identifiers.' },

  { type: 'h2', text: '2. Who uses cookies?' },
  { type: 'p', text: 'The website www.noma.md is run by “NOMA DESIGN” S.R.L., IDNO 1026023147756, with its registered office in Chisinau, 79/2 Gheorghe Asachi St., office 20, Republic of Moldova.' },
  { type: 'p', text: 'For questions about the use of cookies, you can contact us at:' },
  { type: 'ul', items: ['E-mail: office@noma.md', `Phone: ${PHONE}`] },

  { type: 'h2', text: '3. What categories of cookies do we use?' },
  { type: 'p', text: 'Depending on the purpose they are used for, cookies can be classified into the following categories:' },
  { type: 'h3', text: '3.1. Strictly necessary cookies' },
  { type: 'p', text: 'These cookies are needed for the technical operation of the website and to provide the services requested by the user. They can ensure:' },
  { type: 'ul', items: ['the operation and security of the website;', 'remembering preferences regarding the use of cookies;', 'keeping the selected language;', 'the operation of forms and other technical elements.'] },
  { type: 'p', text: 'Strictly necessary cookies do not require the user’s consent, as long as they are used exclusively for the necessary technical purposes.' },
  { type: 'p', text: 'As of the last update, the website does not place strictly necessary cookies. For the same technical purposes it uses the browser’s local storage, a technology similar to cookies, which holds the following entries:' },
  {
    type: 'table',
    head: ['Name', 'Type', 'Purpose', 'Duration'],
    rows: [
      ['noma-analytics-consent', 'Local storage', 'Remembering the choice made in the cookie banner (accepted or refused)', 'Until deleted by the user'],
      ['noma-lang', 'Local storage', 'Keeping the selected language', 'Until deleted by the user'],
      ['noma:leave', 'Session storage', 'Remembering the page and position the user left from, to return to the same place', 'Until the tab is closed'],
      ['noma:origin', 'Session storage', 'Remembering the page a project was opened from, for the back button', 'Until the tab is closed'],
      ['noma:list-return', 'Session storage', 'Remembering the project opened from the list, to return to the same card', 'Until the tab is closed'],
    ],
  },
  { type: 'h3', text: '3.2. Analytics and performance cookies' },
  { type: 'p', text: 'With the user’s consent, “NOMA DESIGN” S.R.L. uses Google Analytics to analyze how visitors interact with the website.' },
  { type: 'p', text: 'This tool provides statistical information about:' },
  { type: 'ul', items: ['the number of visitors;', 'the sources visitors come from;', 'the pages visited;', 'the duration and frequency of visits;', 'interactions with elements of the website;', 'the use of forms and access to contact channels.'] },
  { type: 'p', text: 'Google Analytics is not intended to directly collect the name, e-mail address, phone number or content of messages sent through the contact form.' },
  { type: 'p', text: 'Analytics cookies are activated only after consent has been given through the cookie banner.' },
  { type: 'h3', text: '3.3. Marketing and advertising cookies' },
  { type: 'p', text: 'At present, “NOMA DESIGN” S.R.L. does not use marketing or advertising cookies to profile users and show personalized ads through the website. If such tools are introduced, the policy will be updated and users’ consent will be requested before they are activated.' },

  { type: 'h2', text: '4. Cookies used by Google Analytics' },
  { type: 'p', text: 'The following cookies may be used within the Google Analytics tool:' },
  {
    type: 'table',
    head: ['Name', 'Purpose', 'Stated duration'],
    rows: [
      ['_ga', 'Distinguishing users for statistical purposes', 'Up to 2 years'],
      ['_ga_LS3F3W1WJY', 'Keeping session information and measuring interactions', 'Up to 2 years'],
    ],
  },
  { type: 'p', text: 'The actual duration may depend on how the service is configured and on the user’s browser settings.' },
  { type: 'p', text: 'Google Analytics is provided by Google LLC and/or its affiliates, under the terms applicable to the service. Additional information about how Google uses data can be found in Google’s documentation and privacy policy.' },

  { type: 'h2', text: '5. Cookies and resources provided by third parties' },
  { type: 'p', text: 'The website may use services provided by third parties, needed for its operation and improvement. These may include:' },
  { type: 'ul', items: ['Vercel – provider of hosting and technical infrastructure services;', 'Google Analytics – traffic analytics tool, activated only after consent is given;', 'Google Fonts – service used to load the website’s fonts.'] },
  { type: 'p', text: 'The page noma.md/curs shows a virtual tour provided by Kuula (kuula.co). When the tour loads, the provider places the following cookie:' },
  {
    type: 'table',
    head: ['Name', 'Provider', 'Purpose', 'Stated duration'],
    rows: [
      ['AWSALBCORS', 'kuula.co', 'Distributing requests between the virtual tour provider’s servers', '7 days'],
    ],
  },
  { type: 'p', text: 'Loading some external resources may cause certain technical information, such as the IP address, to be sent to the providers concerned, even if these are not cookies. The processing of data by third-party providers is also subject to their own privacy policies and terms of use.' },

  { type: 'h2', text: '6. How do you give or withdraw consent?' },
  { type: 'p', text: 'On your first visit to the website, you are shown a banner through which you can accept or refuse the use of cookies that are not strictly necessary. You can:' },
  { type: 'ul', items: ['accept the use of analytics cookies;', 'refuse cookies that are not strictly necessary;', 'change your preferences later.'] },
  { type: 'p', text: 'Refusing analytics cookies does not affect access to the essential content and functions of the website. Consent can be withdrawn or changed at any time through the “Cookie settings” option, available in the website footer. Withdrawing consent does not affect the lawfulness of the use of cookies before the moment of withdrawal.' },

  { type: 'h2', text: '7. Managing cookies through the browser' },
  { type: 'p', text: 'Besides the management tool available on the website, users can configure their browser to block or delete cookies. Instructions on managing cookies can be found in the help section of the browser used.' },
  { type: 'p', text: 'Disabling certain cookies may affect how some parts of the website work.' },

  { type: 'h2', text: '8. Retention period' },
  { type: 'p', text: 'Cookies are kept on the user’s device for the period set by each cookie or until the user deletes them. Aggregated statistical information collected through Google Analytics is kept on Google’s servers for 14 months, after which it is deleted automatically.' },

  { type: 'h2', text: '9. Final provisions' },
  { type: 'p', text: '“NOMA DESIGN” S.R.L. may change this Cookie Policy if the technologies used change, new services are introduced or the applicable legal framework changes.' },
  { type: 'p', text: 'The updated version will be published on the website www.noma.md.' },
  { type: 'p', text: 'For more information about how we protect personal data and about your rights (right of access, erasure, restriction, etc.), please see the Privacy Policy published on the website www.noma.md.' },

  { type: 'p', text: 'NOMA DESIGN S.R.L.' },
  { type: 'p', text: `office@noma.md\n${PHONE}` },
];
