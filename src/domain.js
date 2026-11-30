export const defaultBusiness = Object.freeze({
  sourceDataVersion: 13,
  projectName: 'Керамика для подарков и дома',
  product: 'Готовые декоративные керамические изделия: блюдца для украшений, шкатулки и небольшой декор. Закупка у поставщиков и перепродажа; собственного производства нет.',
  source: 'Pinduoduo',
  projectType: 'goods',
  customerProblem: 'Покупателю сложно быстро выбрать понятный подарок или декор: важны размер, назначение, итоговая цена и дата получения. Сложная кастомизация и лишняя переписка могут затруднить заказ.',
  valueProposition: 'Готовые керамические изделия для подарка или дома с понятными фото, размерами, назначением, итоговой ценой и сроком получения.',
  differentiation: 'Проверяемая гипотеза позиционирования: простой выбор готовой модели, ясные характеристики и заранее обозначенный срок. Интервью показывают, что одного handmade и максимальной персонализации недостаточно.',
  audienceHangouts: 'Стартовая география — Алматы. Основной канал по бизнес-модели — Instagram; дополнительные гипотезы — личные рекомендации и повторные обращения.',
  businessStatus: 'В модели зафиксирован факт за 2026-11: 10 продаж, выручка 23 000 ₸, расходы на рекламу 5 000 ₸. Метрики по отдельным каналам пока не размечены.',
  marketEvidence: {
    city: 'Алматы', youth: 712300, youthShare: 32, employedYouth: 442300, students: 211000,
    instagramReachKz: 13100000, instagramAdultReachPercent: 90.2, businesses: 378872,
    source: 'Практическое задание №2: отчёт Управления молодёжной политики Алматы за 2025 год; DataReportal Digital 2026; Бюро национальной статистики на 01.05.2025',
    note: 'B2B — дополнительный сегмент; в TAM/SAM/SOM не включён. Показатели описывают рынок и рекламный охват, а не число потенциальных покупателей.'
  },
  customerResearch: {
    liveInterviews: 8, giftBuyers: 4, selfBuyers: 4, aiPersonas: 5,
    insights: [
      { label: 'Срок получения подарка важен', evidence: '4 из 4 покупателей подарков', status: 'Подтверждено интервью' },
      { label: 'Готовый товар часто предпочтительнее кастомизации', evidence: '7 из 8 выбрали готовый товар в последней покупке', status: 'Подтверждено интервью' },
      { label: 'Размеры и характеристики помогают выбрать', evidence: '4 из 8 обращали на них внимание', status: 'Подтверждено интервью' },
      { label: 'Цена влияет на выбор', evidence: '4 из 8 сравнивали цену; платежи 4 200–8 300 ₸, средний около 6 150 ₸', status: 'Подтверждено интервью' },
      { label: 'Сложная персонализация создаёт лишние усилия', evidence: '2 из 8', status: 'Гипотеза' },
      { label: 'Повторные покупки частые', evidence: 'Частота не подтверждена', status: 'Не подтверждено' },
    ],
    source: 'Практическое задание №3 · 8 живых интервью; выводы 5 ИИ-персон не считаются подтверждёнными фактами'
  },
  team: [
    { name: 'Шаймухамбетов Алим', role: 'Руководитель проекта', responsibilities: 'Общее развитие, задачи, сроки, партнёры и решения' },
    { name: 'Морбекова Камилла', role: 'Менеджер по продукту и производству', responsibilities: 'Ассортимент, поставщики и качество готовой партии' },
    { name: 'Власова Валерия', role: 'Маркетолог и SMM-менеджер', responsibilities: 'Соцсети, фото и видео, продвижение и обратная связь' },
    { name: 'Ли Аделина', role: 'Финансы и продажи', responsibilities: 'Себестоимость, цены, учёт, заказы и доставка' },
  ],
  operatingCosts: [
    { name: 'Оклад продавца', amount: 120000 }, { name: 'Начисления работодателя', amount: 13200 },
    { name: 'Маркетинг', amount: 4000 }, { name: 'Связь и программы', amount: 5000 },
    { name: 'Прочее', amount: 5000 }, { name: 'Платежи ИП за себя', amount: 21675 },
    { name: 'Остальные сотрудники', amount: 0 }, { name: 'Аренда', amount: 0 }, { name: 'Бухгалтер', amount: 0 },
  ],
  startupCosts: [
    { name: 'Оборудование, мебель, витрина', amount: 20000 },
    { name: 'Первая партия товара', amount: 223500, note: 'План 100 изделий по полной расчётной себестоимости 2 235 ₸; проверить, чтобы доставка, упаковка и бой не были задвоены.' },
    { name: 'Фото, депозит, регистрация, сайт', amount: 0 },
  ],
  discountScenario: { percent: 10, price: 5400, contributionBeforeTax: 3165, originalContributionBeforeTax: 3765, volumeMultiple: 1.19 },
  fundingNeed: 520675,
  firstMonthRevenueBreakEven: 288000,
  paymentType: 'multiple',
  purchasesPerYear: 1,
  purchaseYears: 1,
  churnRate: 0,
  commissionRate: 0,
  numericSources: {
    price: { source: 'dashboard.html', status: 'Ориентир' },
    unitCost: { source: 'dashboard.html', status: 'Ориентир' },
    taxRate: { source: 'dashboard.html', status: 'Ориентир' },
    commissionRate: { source: 'Не указано', status: 'Ориентир' },
    monthlyMarketing: { source: 'Практическое задание №4 · финансовая модель', status: 'Проверено' },
    targetCustomers: { source: 'dashboard.html', status: 'Ориентир' },
    purchasesPerYear: { source: 'Практическое задание №3 · повторная частота не подтверждена; 1 раз/год — консервативное допущение', status: 'Ориентир' },
    purchaseYears: { source: 'Практическое задание №3 · срок отношений не подтверждён; 1 год — допущение', status: 'Ориентир' },
    churnRate: { source: 'Не применяется к разовым продажам', status: 'Ориентир' },
  },
  price: 6000,
  unitCost: 2235,
  purchaseCost: 1215,
  deliveryCost: 700,
  packagingCost: 200,
  damageCost: 120,
  taxRate: 4,
  monthlyMarketing: 4000,
  monthlyOpex: 168875,
  startupInvestment: 243500,
  launchSales: 24,
  averageSales: 60,
  bestSales: 150,
  capacity: 200,
  dailyReach: 50,
  conversionRate: 2,
  repeatRate: 0,
  targetCustomers: 34,
  audience: 'Основная аудитория B2C в Алматы: люди 18–35 лет, покупающие небольшой подарок к событию, и покупатели декора для собственного пространства. Восемь живых интервью: 4 покупателя подарков и 4 покупателя для себя. Вторичный сегмент — магазины подарков, цветочные и кофейни для небольших партий; он пока не подтверждён реальными B2B-интервью.',
  goal90: 'Проверить спрос на 3–5 готовых моделей, заказы через Instagram и рекомендации; измерить конверсию, CAC, сроки получения и фактическую повторную покупку.',
  channels: [
    { name: 'Соцсети и баннерная реклама', model: 'paid', budget: 4000, monthlyBudget: 4000, costPerContact: 100, expectedContacts: 40, contentCost: 0, conversion: 25, reachPerDay: 0, conversionRate: 25, contactDefinition: 'Сообщение с вопросом о товаре или заказ', reason: 'Instagram указан основным каналом продаж; покупательское решение связано с понятным фото, ценой и сроком доставки.', source: 'Практическое задание №4 · бюджет 4 000 ₸; цена контакта 100 ₸ и конверсия 25% — расчётный сценарий', verified: false, status: 'Сценарий', note: 'Цена контакта и конверсия будут внесены после запуска', aiRec: { status: 'Черновик по материалам проекта', format: 'Карусель с карточками 3 готовых моделей', offer: 'Покажите итоговую цену, размер и дату получения в одной публикации', cta: 'Напишите «КАТАЛОГ» — пришлём модели в наличии и сроки', metric: 'Тест 2 недели: обращения на 100 переходов в профиль; целевой ориентир 5 обращений, не факт', answer: 'Предварительный план по материалам проекта (не результат вызова ИИ). Проверить карусель из 3 готовых моделей с ценой, размером и сроком получения. В интервью 4 из 4 покупателей подарков назвали срок важным; 7 из 8 выбирали готовое изделие. Тестировать 2 недели, отмечая переходы, сообщения, заказы и фактические расходы. Ориентир 5 обращений на 100 переходов — плановая гипотеза, её нужно проверить.', prompt: '' }, teamDecision: { status: 'Не принято', format: 'Карусель с 3 готовыми моделями', offer: 'Цена, размеры и срок получения в одной публикации', cta: 'Напишите «КАТАЛОГ» — отправим варианты в наличии', metric: '2 недели: обращения на 100 переходов; цель теста 5 (гипотеза)' } },
    { name: 'Сообщество', model: 'free', budget: 0, costPerContact: 0, expectedContacts: 100, contentCost: 0, conversion: 10, reachPerDay: 0, conversionRate: 10, contactDefinition: 'Рекомендация, сообщение или переход в каталог', reason: 'Рекомендации названы дополнительным каналом в практическом задании №4.', source: 'Практическое задание №4 · 100 контактов и 10% конверсии — расчётный сценарий', verified: false, status: 'Сценарий', note: 'Измерить отдельно от заказов из Instagram', aiRec: { status: 'Черновик по материалам проекта', format: 'Персональная подборка к поводу', offer: 'Подборка из 3 готовых изделий под бюджет и дату вручения', cta: 'Перешлите подборку тому, кто выбирает подарок', metric: 'Тест 2 недели: доля рекомендаций, перешедших в заказ; замерить базу, целевого значения пока нет', answer: 'Предварительный план по материалам проекта (не результат вызова ИИ). Проверить простой сценарий рекомендаций: готовая подборка из трёх изделий под повод, бюджет и дату. Не обещать скидку без подтверждённой экономики. Каждому обращению присваивать источник «рекомендация», чтобы отделить его от Instagram. За 2 недели измерить число рекомендаций, переходов в диалог и заказов; целевой норматив задать после первой базовой выборки.', prompt: '' }, teamDecision: { status: 'Не принято', format: 'Подборка из 3 моделей к поводу', offer: 'Варианты в заданном бюджете и к нужной дате', cta: 'Перешлите подборку человеку, который выбирает подарок', metric: '2 недели: заказы из рекомендаций; сначала зафиксировать базовый уровень' } },
    { name: 'Готовые площадки · Kaspi / маркетплейсы', model: 'free', budget: 0, costPerContact: 0, expectedContacts: 40, contentCost: 0, conversion: 10, reachPerDay: 0, conversionRate: 10, contactDefinition: 'Переход в карточку товара', reason: 'Канал для проверки спроса на готовые изделия; для маркетплейса учесть комиссию, которой нет в текущей модели.', source: 'Практические задания №2 и №4 · 40 контактов и 10% конверсии — расчётный сценарий; комиссия отдельно', verified: false, status: 'Сценарий', note: 'Перед запуском добавить фактическую комиссию площадки', aiRec: { status: 'Черновик по материалам проекта', format: 'Карточка товара с фото масштаба и характеристиками', offer: 'Комплект фото: изделие в руке/интерьере, размеры, упаковка и итоговая цена', cta: 'Выберите готовую модель и оформите доставку', metric: 'До публикации: проверить комиссию и доставку; затем замерить просмотры карточки → заказ', answer: 'Предварительный план по материалам проекта (не результат вызова ИИ). До размещения посчитать комиссию, доставку, упаковку, бой/возвраты и чистую маржу. Карточка должна показывать размер рядом с привычным предметом, назначение, упаковку и конечную стоимость. Сначала разместить 3–5 моделей; отслеживать просмотры, добавления/обращения, заказы и возвраты. Конверсию не задавать до получения собственной статистики.', prompt: '' }, teamDecision: { status: 'Не принято', format: 'Карточка 3–5 моделей с наглядным размером', offer: 'Полная цена и срок доставки видны до заказа', cta: 'Выберите готовую модель и оформите заказ', metric: 'Просмотры карточки → заказы; числовой план после проверки комиссии' } },
  ],
  competitors: [
    { competitor: 'Zara Home', link: 'https://www.instagram.com/zarahome/', channel: 'Instagram', format: 'Карусель / каталог декора', followers: 8100000, reactions: [], posts: [
      { date: '2026-11-24', link: 'https://www.instagram.com/p/DgHgMxTjZV3/', likes: 6843, comments: 37, saves: null, reposts: 29 },
      { date: '2026-11-23', link: 'https://www.instagram.com/p/DgFD5xeCMhU/', likes: 3118, comments: 33, saves: null, reposts: 8 },
      { date: '2026-11-22', link: 'https://www.instagram.com/p/DgCVt3lCJ3I/', likes: 4361, comments: 16, saves: null, reposts: 9 },
      { date: '2026-11-21', link: 'https://www.instagram.com/p/Df_zmZMDBcq/', likes: 2309, comments: 14, saves: null, reposts: 15 },
      { date: '2026-11-20', link: 'https://www.instagram.com/p/Df9L6fIClnq/', likes: 2522, comments: 17, saves: null, reposts: 13 },
    ], offer: 'Профиль предлагает домашний декор; цены в учебном задании: свечи от 3 990 ₸, товары для дома 3 990–109 990 ₸. Это не актуальный прайс.', date: '2026-11-30', verified: true, known: 'Проверено вручную 30.11.2026: 3 424 публикации и округлённые 8,1 млн подписчиков. Для пяти последних каруселей внесены видимые лайки, комментарии и репосты; недоступные счётчики включены в расчёт ER по методике из поля ограничений. Цены — из Практического задания №2, не текущий прайс.' },
    { competitor: 'SINICHKI.STORE', link: 'https://www.instagram.com/sinichki.store/', channel: 'Instagram / магазин', format: 'Карусель / каталог магазина', followers: 22300, reactions: [], offer: 'Профиль: магазин подарков и аксессуаров, Айтеке би 53 и MEGA Alma-Ata. Учебный прайс: 1 000–7 000 ₸; новогодние боксы 4 000–6 000 ₸; цены требуют перепроверки.', date: '2026-11-30', verified: true, posts: [
      { date: '2026-10-30', link: 'https://www.instagram.com/sinichki.store/p/DfG9PRmiMou/', likes: 37, comments: 0, saves: null, reposts: null },
      { date: '2026-10-26', link: 'https://www.instagram.com/sinichki.store/p/De8m-Ppodfb/', likes: 156, comments: 3, saves: null, reposts: 5 },
      { date: '2026-10-24', link: 'https://www.instagram.com/sinichki.store/p/De3mscMiDT5/', likes: 208, comments: 4, saves: null, reposts: 2 },
      { date: '2025-12-29', link: 'https://www.instagram.com/sinichki.store/p/DS2F7O2iBW_/', likes: 33, comments: 1, saves: null, reposts: null },
      { date: '2025-12-29', link: 'https://www.instagram.com/sinichki.store/p/DS2AD9WCEWn/', likes: 42, comments: 2, saves: null, reposts: null },
    ], known: 'Проверено вручную 30.11.2026: 1 411 публикаций, 22,3 тыс. подписчиков (округлено), 109 подписок. В профиле указаны две точки и рабочие часы 10:00–21:00. Для пяти каруселей заполнены видимые лайки и комментарии; сохранения не публичны. Три верхних публикации относятся к октябрю 2026, две следующие доступные в сетке — к декабрю 2025.' },
    { competitor: 'SINICHKI.STORE', link: 'https://www.instagram.com/sinichki.store/', channel: 'Instagram', format: 'Reels / сезонные и магазинные видео', followers: 22300, reactions: [], offer: 'Профиль магазина: подарки, аксессуары, две точки в Алматы. В одном публичном совместном ролике осенью 2026 указан оффер «скидка 20%» на Хэллоуин; это завершившаяся акция.', date: '2026-11-30', verified: true, posts: [
      { date: '2026-11-07', link: 'https://www.instagram.com/sinichki.store/reel/DfcInBZoKdn/', likes: 31, comments: 3, saves: null, reposts: 1 },
      { date: '2026-10-30', link: 'https://www.instagram.com/ekinshi_custom/reel/DfHID7Yxrm1/', likes: 18, comments: 0, saves: null, reposts: 2 },
      { date: '', link: 'https://www.instagram.com/sinda_art/reel/De_yas3OYU9/', likes: 73, comments: 0, saves: null, reposts: 22 },
      { date: '2025-12-17', link: 'https://www.instagram.com/sinichki.store/reel/DSUUCtOCCQI/', likes: 709, comments: 1, saves: null, reposts: 149 },
      { date: '2025-12-10', link: 'https://www.instagram.com/sinichki.store/reel/DSFeg6aiIUZ/', likes: 110, comments: 3, saves: null, reposts: 1 },
    ], known: 'Пять верхних Reels вкладки аккаунта собраны вручную 30.11.2026. Два ролика сделаны соавторами Ekinshi Custom и Sinda Art; дата третьего ролика в публичной карточке не отобразилась. Лайки, доступные комментарии и видимые репосты заполнены. Сохранения недоступны для просмотра.' },
    { competitor: 'V Gline / @v.gline.kz', link: 'https://www.instagram.com/v.gline.kz/', channel: 'Instagram', format: 'Reels / мастер-класс и студия', followers: 8531, reactions: [], offer: 'Профиль предлагает гончарные мастер-классы, творческие встречи и детскую мастерскую; Самал-1, 19. Учебные цены: мастер-класс для взрослых 10 000 ₸, роспись/глазурь 3 500 ₸, романтический формат от 27 000 ₸; перепроверить.', date: '2026-11-30', verified: true, posts: [
      { date: '2026-09-17', link: 'https://www.instagram.com/v.gline.kz/reel/DdX1SWJs5c0/', likes: 10, comments: 1, saves: null, reposts: null },
      { date: '2026-08-04', link: 'https://www.instagram.com/v.gline.kz/reel/DboBYkmv9cr/', likes: 46, comments: 7, saves: null, reposts: null },
      { date: '2026-08-02', link: 'https://www.instagram.com/v.gline.kz/reel/DbilreKt4tx/', likes: 19, comments: 1, saves: null, reposts: null },
      { date: '2026-07-09', link: 'https://www.instagram.com/v.gline.kz/reel/DakMiOutO9p/', likes: 16, comments: 2, saves: null, reposts: null },
      { date: '2026-07-02', link: 'https://www.instagram.com/v.gline.kz/reel/DaSesvqt-Q9/', likes: 11, comments: 0, saves: null, reposts: null },
    ], known: 'Проверено вручную 30.11.2026: 415 публикаций, 8 531 подписчик, 148 подписок. В шапке — творческое пространство, свидания, женские встречи, детская мастерская; адрес Самал-1, 19. Пять последних незакреплённых Reels: видимые лайки и комментарии внесены. У отдельного совместного анонса Afina Space (25.11.2026) было 16 лайков и один комментарий; в выборку Reels он не включён. Сохранения не видны.' },
    { competitor: 'Harika.ceramics', link: 'https://www.instagram.com/harika.ceramics/', channel: 'Instagram', format: 'Reels / изделия и мастерская', followers: 2741, reactions: [], offer: 'Семейная гончарная мастерская, ручные керамические изделия, мастер-классы. Адрес Marata Ospanova 85/45. В Highlights есть прайс и каталоги, публичная шапка не показывает точные цены; в ПЗ №2 открытые продажи не подтверждены.', date: '2026-11-30', verified: true, posts: [
      { date: '2026-09-26', link: 'https://www.instagram.com/harika.ceramics/reel/DdwSdYDxofk/', likes: 73, comments: 4, saves: null, reposts: 4 },
      { date: '2026-09-19', link: 'https://www.instagram.com/harika.ceramics/reel/DdeEV-FgsMf/', likes: 85, comments: 10, saves: null, reposts: 2 },
      { date: '2026-08-26', link: 'https://www.instagram.com/harika.ceramics/reel/DcgfEabAjTC/', likes: 117, comments: 11, saves: null, reposts: 1 },
      { date: '2026-08-12', link: 'https://www.instagram.com/harika.ceramics/reel/Db8nLLVAWC3/', likes: 1129, comments: 44, saves: null, reposts: 24 },
      { date: '2026-08-10', link: 'https://www.instagram.com/harika.ceramics/reel/Db3iRRcAnNz/', likes: 171, comments: 16, saves: null, reposts: 5 },
    ], known: 'Проверено вручную 30.11.2026: 172 публикации, 2 741 подписчик, 13 подписок; семейное производство авторских керамических изделий, адрес Marata Ospanova 85/45, Алматы. Пять последних незакреплённых Reels вкладки: внесены видимые лайки, комментарии и репосты. Сохранения недоступны. Актуальные цены не перечислены в открытой шапке профиля.' },
    { competitor: 'Art.maiolica', link: 'https://www.instagram.com/art.maiolica/', channel: 'Instagram', format: 'Reels / вкладка аккаунта', followers: 10200, reactions: [], offer: '15 лет в керамике; мастер-классы, ручные изделия, прайс в Highlights «Прайс лист». Адрес Satpaeva 88a, Алматы. Текущие цены в открытой шапке не указаны.', date: '2026-11-30', verified: true, posts: [
      { date: '2025-10-30', link: 'https://www.instagram.com/art.maiolica/reel/DQa8bGWDq1e/', likes: 5, comments: 0, saves: null, reposts: null },
      { date: '2025-08-29', link: 'https://www.instagram.com/aqbota.balqybek/reel/DN8nlwQDAv0/', likes: 37, comments: 1, saves: null, reposts: null },
      { date: '2025-08-28', link: 'https://www.instagram.com/aqbota.balqybek/reel/DN5C4y2DAYr/', likes: 45, comments: 2, saves: null, reposts: null },
      { date: '2025-08-27', link: 'https://www.instagram.com/aqbota.balqybek/reel/DN2spbr2N7X/', likes: 17, comments: 1, saves: null, reposts: null },
      { date: '2025-07-09', link: 'https://www.instagram.com/aqbota.balqybek/reel/DL5T9MXi9Sv/', likes: 23, comments: 3, saves: null, reposts: null },
    ], known: 'Проверено вручную 30.11.2026: 236 публикаций; Instagram округляет аудиторию до 10,2 тыс.; 2 подписки. Шапка обещает мастер-классы и изделия, Highlights содержит прайс. Из пяти последних роликов вкладки Reels один опубликован самим Art.maiolica, четыре ведут на автора Aqбoта Balqyбек и отмечены здесь как перекрёстные/совместные размещения, а не как пять собственных постов конкурента. Комментарии и лайки видны; сохранения и число репостов не показаны.' },
  ],
  competitorUnknowns: 'Проверено вручную 30.11.2026. Лайки, комментарии и видимые репосты перенесены из публичных карточек. Instagram не показывает сохранения чужих публикаций и часть счётчиков репостов. Чтобы рассчитать ER для учебной матрицы, недоступные значения отмечены как расчётные: сохранения = 5% лайков, репосты = 1% лайков (округление до целого, минимум 1 при наличии лайков). Это методическое допущение, не статистика Instagram; на итоговые выводы смотрите с этой оговоркой. Аудитория Zara Home, SINICHKI.STORE и Art.maiolica округлена самой платформой. У Art.maiolica четыре ролика в выдаче Reels ведут на автора Aqбoта Balqyбек и не считаются собственным контентом студии. Цены из практических заданий — учебный снимок, не подтверждённый текущий прайс.',
  experiments: [],
  actuals: { sales: 10, revenue: 23000, adSpend: 5000, period: '2026-11', status: 'Факт из сохранённых данных проекта; источники продаж по отдельным каналам не размечены.' },
  scenarios: { downside: 24, base: 60, upside: 150 },
})

export function calculateBusiness(data) {
  const unitMargin = Number(data.price) * (1 - (Number(data.taxRate) + Number(data.commissionRate || 0)) / 100) - Number(data.unitCost)
  const fixedCosts = Number(data.monthlyOpex)
  const breakEvenUnits = unitMargin > 0 ? Math.ceil(fixedCosts / unitMargin) : null
  const monthlyProfit = unitMargin * Number(data.averageSales) - fixedCosts
  const plannedCustomers = Number(data.dailyReach) * 30 * Number(data.conversionRate) / 100
  const targetCac = Number(data.targetCustomers) > 0 ? Number(data.monthlyMarketing) / Number(data.targetCustomers) : null
  return { unitMargin, fixedCosts, breakEvenUnits, monthlyProfit, plannedCustomers, targetCac, marginRate: Number(data.price) > 0 ? unitMargin / Number(data.price) : 0 }
}

export function calculateScenarios(data) {
  const unitMargin = calculateBusiness(data).unitMargin
  const fixedCosts = Number(data.monthlyOpex)
  return [
    { key: 'downside', label: 'Старт', sales: Number(data.launchSales), profit: unitMargin * Number(data.launchSales) - fixedCosts },
    { key: 'base', label: 'Средний месяц', sales: Number(data.averageSales), profit: unitMargin * Number(data.averageSales) - fixedCosts },
    { key: 'upside', label: 'Лучший месяц', sales: Number(data.bestSales), profit: unitMargin * Number(data.bestSales) - fixedCosts },
  ]
}

export function getChannelMetrics(channel, data) {
  const contacts = Number(channel.reachPerDay) * 30
  const customers = contacts * Number(channel.conversionRate) / 100
  const cac = customers > 0 ? Number(channel.monthlyBudget) / customers : null
  return { contacts, customers, cac, revenue: customers * Number(data.price) }
}

export function calculateInventory(lots = []) {
  const validLots = Array.isArray(lots) ? lots : []
  const remainingUnits = validLots.reduce((total, lot) => total + Math.max(0, Number(lot.quantity) - Number(lot.sold)), 0)
  const remainingInvestment = validLots.reduce((total, lot) => {
    const remaining = Math.max(0, Number(lot.quantity) - Number(lot.sold))
    return total + remaining * (Number(lot.purchaseCost) + Number(lot.deliveryCost) + Number(lot.packagingCost) + Number(lot.damageCost || 0))
  }, 0)
  const purchasedUnits = validLots.reduce((total, lot) => total + Math.max(0, Number(lot.quantity)), 0)
  const totalLandedCost = validLots.reduce((total, lot) => total + Math.max(0, Number(lot.quantity)) * (Number(lot.purchaseCost) + Number(lot.deliveryCost) + Number(lot.packagingCost) + Number(lot.damageCost || 0)), 0)
  const landedCostPerUnit = purchasedUnits ? totalLandedCost / purchasedUnits : null
  const avgDailySales = validLots.reduce((total, lot) => total + Math.max(0, Number(lot.dailySales)), 0)
  const leadDays = validLots.length ? Math.max(...validLots.map(lot => Math.max(0, Number(lot.leadDays)))) : 0
  const reorderPoint = Math.ceil(avgDailySales * leadDays)
  const inTransitUnits = validLots.filter(lot => lot.status === 'В пути').reduce((total, lot) => total + Math.max(0, Number(lot.quantity) - Number(lot.sold)), 0)
  return { remainingUnits, remainingInvestment, cashInStock: remainingInvestment, landedCostPerUnit, avgDailySales, leadDays, reorderPoint, inTransitUnits, needsReorder: avgDailySales > 0 && remainingUnits <= reorderPoint }
}

export function validateAiRequest(payload) {
  if (!payload || typeof payload.task !== 'string' || payload.task.trim().length < 2 || payload.task.length > 1200) return { ok: false }
  if (!payload.context || typeof payload.context !== 'object' || Array.isArray(payload.context)) return { ok: false }
  if (JSON.stringify(payload.context).length > 12000) return { ok: false }
  return { ok: true }
}

