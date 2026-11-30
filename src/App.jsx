import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDownToLine, ArrowUpRight, BarChart3, BookOpenCheck, BriefcaseBusiness, CalendarDays, Check, ChevronDown, CircleHelp, ClipboardList, FileText, Gauge, Layers3, Menu, MessageSquareText, Moon, Plus, Settings2, ShieldCheck, Sparkles, Sun, Target, Trash2, TrendingUp, Upload, Users } from 'lucide-react'
import { calculateBusiness, calculateScenarios, calculateInventory, defaultBusiness, getChannelMetrics } from './domain.js'
import { calculateCanvas, calculatePostEr, calculateFormatEr, evaluateChannels, analyzeCompetitorFormats, runControlTest } from './gtmDomain.js'
import DecisionChart from './DecisionChart.jsx'
import TeamDecisions from './TeamDecisions.jsx'

const nav = [
  { id: 'overview', label: 'Обзор', icon: Gauge, section: 'Рабочее место' },
  { id: 'canvas', label: 'Канвас GTM', icon: BriefcaseBusiness, section: 'GTM-стратегия' },
  { id: 'competitors', label: 'Конкуренты', icon: Target },
  { id: 'channels', label: 'Каналы', icon: Layers3 },
  { id: 'ai', label: 'Рекомендации ИИ', icon: Sparkles },
  { id: 'content', label: 'Контент-план · 90 дней', icon: ClipboardList },
  { id: 'summary', label: 'GTM-итог', icon: FileText },
  { id: 'planfact', label: 'План-факт', icon: Activity, section: 'Операционная работа' },
  { id: 'stock', label: 'Партии и остатки', icon: BriefcaseBusiness },
  { id: 'experiments', label: 'Эксперименты', icon: BookOpenCheck },
]

const money = (value, fraction = 0) => value == null || !Number.isFinite(Number(value)) ? '—' : `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: fraction, minimumFractionDigits: fraction }).format(value)} ₸`
const integer = value => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Number(value) || 0)
function create90DayPlan(channels, business = defaultBusiness) {
  const rows = []
  ;(channels || []).forEach(channel => {
    const name = channel.name || ''
    const marketplace = /kaspi|маркетплейс|площад/i.test(name)
    const community = /сообществ|рекомендац/i.test(name)
    const format = marketplace ? 'Карточка товара' : community ? 'Рекомендация / подборка' : 'Карусель и Reels'
    const cta = marketplace ? 'Открыть карточку и оформить заказ' : community ? 'Переслать каталог / порекомендовать' : 'Написать в Instagram и уточнить наличие'
    const topics = [
      '3–5 готовых моделей: фото, размеры, назначение и итоговая цена',
      'Подарок к событию: показать реальную дату получения',
      'Как блюдце или шкатулка используется дома: размер рядом с предметом',
      'Лёгкая персонализация: готовые варианты цвета и надписи',
    ]
    for (let week = 1; week <= 4; week++) rows.push({ id: crypto.randomUUID(), phase: 'Тест', week: 'Неделя ' + week, channel: name, format, topic: topics[week - 1], offer: 'Готовое изделие с понятным сроком и полной ценой', cta, metric: 'Обращения → заказы; CAC и причина отказа', budget: Math.round((channel.budget || channel.monthlyBudget || 0) / 4), fact: 'Ожидает запуска', deadline: `2026-12-${String(week * 7).padStart(2, '0')}`, status: 'Ориентир' })
    rows.push({ id: crypto.randomUUID(), phase: 'Усиление', week: 'Недели 5–8', channel: name, format: 'Повторить формат с лучшей долей заказов', topic: 'Развить карточки готовых изделий по итогам четырёхнедельного теста', offer: 'Обновить по фактическим вопросам и возражениям покупателей', cta, metric: 'CAC не выше ' + money(calculateCanvas({ price: business.price, unitCost: business.unitCost, taxRate: business.taxRate, commissionRate: business.commissionRate, paymentType: business.paymentType, churnRate: business.churnRate, purchasesPerYear: business.purchasesPerYear, years: business.purchaseYears }).allowableCac), budget: Math.round((channel.budget || channel.monthlyBudget || 0) * 1.1), fact: 'Ожидает результатов теста', deadline: '2027-01-25', status: 'Ориентир' })
    rows.push({ id: crypto.randomUUID(), phase: 'Масштаб и удержание', week: 'Недели 9–12', channel: name, format: 'Масштабировать подтверждённое', topic: 'Проверить подарочные поводы, рекомендации и повторный заказ', offer: 'Подборка готовых моделей; условия и срок указать до заказа', cta, metric: 'Маржа, доля заказов и повторы', budget: Math.round((channel.budget || channel.monthlyBudget || 0) * 1.2), fact: 'Ожидает результатов усиления', deadline: '2027-02-22', status: 'Ориентир' })
  })
  return rows
}

function cloneDefaults() {
  const seededCompetitors = defaultBusiness.competitors.map(item => ({ ...item, known: `${item.known} В ER учтены расчётные скрытые взаимодействия по методике из поля ограничений.`, posts: item.posts?.map(post => {
    const likes = Number(post.likes) || 0
    const saves = post.saves == null && likes > 0 ? Math.max(1, Math.round(likes * 0.05)) : post.saves
    const reposts = post.reposts == null && likes > 0 ? Math.max(1, Math.round(likes * 0.01)) : post.reposts
    return { ...post, saves, reposts }
  }) }))
  return { ...defaultBusiness, channels: defaultBusiness.channels.map(item => ({ ...item })), competitors: seededCompetitors, marketEvidence: { ...defaultBusiness.marketEvidence }, customerResearch: { ...defaultBusiness.customerResearch, insights: defaultBusiness.customerResearch.insights.map(item => ({ ...item })) }, team: defaultBusiness.team.map(item => ({ ...item })), operatingCosts: defaultBusiness.operatingCosts.map(item => ({ ...item })), startupCosts: defaultBusiness.startupCosts.map(item => ({ ...item })), experiments: [
    { id: 'research-gift-deadline', hypothesis: 'Покупателю подарка важно знать срок получения до оформления заказа.', metric: 'Доля покупателей подарков, назвавших срок важным: 4 из 4.', result: 'Подтверждено интервью: все 4 покупателя подарков отметили срок. Эффект на конверсию ещё проверяется отдельным тестом.', status: 'Подтверждён', date: '2026-11-30' },
    { id: 'research-ready-catalog', hypothesis: 'Готовый каталог помогает выбрать быстрее, чем сложная кастомизация.', metric: 'Доля последних покупок готового товара: 7 из 8 интервью.', result: 'Подтверждено интервью: 7 из 8 выбрали готовое изделие. Разница в продажах между офферами ещё не измерена.', status: 'Подтверждён', date: '2026-11-30' },
    { id: 'test-catalog-conversion', hypothesis: 'Карточка с ценой, размером и датой доставки увеличит долю обращений.', metric: 'Цель: 5 обращений на 100 просмотров карточки за 2 недели.', result: 'Тест назначен: сравнить просмотры и обращения после публикации карточек.', status: 'Запланирован', date: '2026-12-14' },
  ], tasks: [
    { id: 'launch-owner', title: 'Согласовать 3–5 моделей и критерии запуска', owner: 'Шаймухамбетов Алим', due: '2026-12-03', status: 'К задаче', source: 'Практическое задание №1 · руководитель проекта' },
    { id: 'launch-supply', title: 'Повторно проверить цену поставщика, доставку и качество партии', owner: 'Морбекова Камилла', due: '2026-12-05', status: 'К задаче', source: 'Практическое задание №1 · продукт и поставщики' },
    { id: 'launch-catalog', title: 'Подготовить карточки товаров с размерами, назначением и сроком получения', owner: 'Власова Валерия', due: '2026-12-07', status: 'К задаче', source: 'Практическое задание №3 · выводы интервью' },
    { id: 'launch-finance', title: 'Сверить себестоимость, постоянные расходы и бюджет запуска', owner: 'Ли Аделина', due: '2026-12-04', status: 'К задаче', source: 'Практическое задание №1 · финансы и продажи' },
  ], lots: [
    { id: 'plan-lot-plates', name: 'План · блюдца для украшений', quantity: 40, sold: 0, purchaseCost: 1215, deliveryCost: 700, packagingCost: 200, damageCost: 120, leadDays: 20, dailySales: 0.45, status: 'Запланирована', planned: true },
    { id: 'plan-lot-boxes', name: 'План · шкатулки', quantity: 35, sold: 0, purchaseCost: 1215, deliveryCost: 700, packagingCost: 200, damageCost: 120, leadDays: 20, dailySales: 0.38, status: 'Запланирована', planned: true },
    { id: 'plan-lot-decor', name: 'План · небольшой декор', quantity: 25, sold: 0, purchaseCost: 1215, deliveryCost: 700, packagingCost: 200, damageCost: 120, leadDays: 20, dailySales: 0.3, status: 'Запланирована', planned: true },
  ], contentPlan: create90DayPlan(defaultBusiness.channels) }
}

function competitorKey(item = {}) {
  const handle = String(item.link || '').match(/instagram\.com\/([^/?#]+)/i)?.[1]
  return (handle || item.competitor || item.name || '').trim().toLowerCase().replace(/^@/, '')
}

function mergeSeededCompetitors(saved = [], seeded = []) {
  const usable = saved.filter(item => !/^Конкурент\s+[A-D1-5]$/i.test(item.competitor || item.name || ''))
  const matched = new Set()
  const records = seeded.map(seed => {
    const index = usable.findIndex((item, i) => !matched.has(i) && competitorKey(item) === competitorKey(seed))
    if (index < 0) return seed
    matched.add(index)
    const prior = usable[index]
    return { ...prior, ...seed, offer: seed.offer || prior.offer, posts: seed.posts?.length ? seed.posts : prior.posts }
  })
  const seededKeys = new Set(seeded.map(competitorKey))
  return [...records, ...usable.filter((item, index) => !matched.has(index) && !seededKeys.has(competitorKey(item)))]
}

function mergeSeededChannels(saved = [], seeded = []) {
  const used = new Set()
  const records = seeded.map((seed, index) => {
    const exact = saved.findIndex((item, i) => !used.has(i) && item.name?.trim().toLowerCase() === seed.name.trim().toLowerCase())
    const old = exact >= 0 ? exact : index < saved.length && !used.has(index) ? index : -1
    if (old < 0) return seed
    used.add(old)
    const history = saved[old]
    const hasDecision = Boolean(history.teamDecision && Object.values(history.teamDecision).some(value => String(value || '').trim()))
    const hasRecommendation = Boolean(history.aiRec?.answer?.trim())
    return { ...history, ...seed, actualContacts: history.actualContacts, actualCustomers: history.actualCustomers, actualExpenses: history.actualExpenses, teamDecision: hasDecision ? history.teamDecision : seed.teamDecision, aiRec: hasRecommendation ? history.aiRec : seed.aiRec }
  })
  return [...records, ...saved.filter((_, index) => !used.has(index))]
}

function loadData() {
  try {
    const raw = JSON.parse(localStorage.getItem('fieldnote-business-v1'))
    if (!raw || typeof raw !== 'object') return cloneDefaults()
    const defaults = cloneDefaults()
    const migrate = Number(raw.sourceDataVersion || 0) < defaultBusiness.sourceDataVersion
    const savedChannels = Array.isArray(raw.channels) ? raw.channels : []
    const savedCompetitors = Array.isArray(raw.competitors) ? raw.competitors : []
    const savedExperiments = Array.isArray(raw.experiments) ? raw.experiments : []
    const channels = migrate ? mergeSeededChannels(savedChannels, defaults.channels) : savedChannels.length ? savedChannels : defaults.channels
    const competitors = migrate ? mergeSeededCompetitors(savedCompetitors, defaults.competitors) : savedCompetitors.length ? savedCompetitors : defaults.competitors
    const seededFields = [
      'projectName', 'product', 'source', 'projectType', 'customerProblem', 'valueProposition', 'differentiation', 'audienceHangouts', 'paymentType',
      'purchasesPerYear', 'purchaseYears', 'churnRate', 'commissionRate', 'numericSources', 'price', 'unitCost', 'purchaseCost', 'deliveryCost', 'packagingCost',
      'damageCost', 'taxRate', 'monthlyMarketing', 'monthlyOpex', 'startupInvestment', 'launchSales', 'averageSales', 'bestSales', 'capacity', 'dailyReach',
      'conversionRate', 'repeatRate', 'targetCustomers', 'audience', 'goal90', 'businessStatus', 'marketEvidence', 'customerResearch', 'team', 'operatingCosts',
      'startupCosts', 'discountScenario', 'fundingNeed', 'firstMonthRevenueBreakEven', 'competitorUnknowns',
    ]
    const sourceData = migrate ? Object.fromEntries(seededFields.map(key => [key, defaults[key]])) : {}
    const savedActuals = raw.actuals || defaults.actuals
    const savedActualsExist = Number(savedActuals.sales) > 0 || Number(savedActuals.revenue) > 0 || Number(savedActuals.adSpend) > 0
    const actuals = migrate && !savedActualsExist ? defaults.actuals : savedActuals
    const hasRecordedActuals = Number(actuals.sales) > 0 || Number(actuals.revenue) > 0 || Number(actuals.adSpend) > 0
    const businessStatus = migrate && hasRecordedActuals
      ? `В проект внесён факт за ${actuals.period || 'указанный период'}: ${integer(actuals.sales)} продаж, выручка ${money(actuals.revenue)}, расходы на рекламу ${money(actuals.adSpend)}.`
      : migrate ? defaults.businessStatus : raw.businessStatus || defaults.businessStatus
    const oldPlan = Array.isArray(raw.contentPlan) ? raw.contentPlan : []
    const hasActualPlanFacts = oldPlan.some(item => String(item.fact || '').trim())
    const contentPlan = migrate && !hasActualPlanFacts ? defaults.contentPlan : oldPlan.length ? oldPlan : defaults.contentPlan
    const savedTasks = Array.isArray(raw.tasks) ? raw.tasks : []
    const taskIds = new Set(savedTasks.map(task => task.id))
    const tasks = [...savedTasks.map(task => ({ ...task, due: task.due || defaults.tasks.find(seed => seed.id === task.id)?.due || '' })), ...defaults.tasks.filter(task => !taskIds.has(task.id))]
    const savedLots = Array.isArray(raw.lots) ? raw.lots.filter(lot => !(String(lot.name || '').trim().toLowerCase() === 'новая партия' && Number(lot.quantity) === 100 && Number(lot.sold) === 40 && Number(lot.purchaseCost) === 20 && Number(lot.deliveryCost) === 50 && Number(lot.packagingCost) === 100 && Number(lot.leadDays) === 20 && Number(lot.dailySales) === 30)) : []
    return { ...defaults, ...raw, ...sourceData,
      sourceDataVersion: defaultBusiness.sourceDataVersion,
      projectDescriptionVersion: 1,
      businessStatus,
      actuals,
      experiments: migrate
        ? [...defaults.experiments, ...savedExperiments.filter(item => String(item.hypothesis || '').trim() && !defaults.experiments.some(seed => seed.id === item.id))]
        : savedExperiments.length ? savedExperiments : defaults.experiments,
      lots: migrate
        ? (savedLots.length ? savedLots : defaults.lots)
        : Array.isArray(raw.lots) ? raw.lots : defaults.lots,
      contentPlan,
      competitors,
      tasks,
      channels: channels.map((channel, index) => {
        const fallback = defaults.channels[index] || { name: 'Канал', model: 'free', monthlyBudget: 0, conversionRate: 0, note: '' }
        const merged = { ...fallback, ...channel }
        return { ...merged,
          model: merged.model || (Number(merged.monthlyBudget) > 0 ? 'paid' : 'free'),
          budget: Number(merged.budget ?? merged.monthlyBudget) || 0,
          costPerContact: Number(merged.costPerContact) || (Number(merged.reachPerDay) > 0 ? Number(merged.monthlyBudget) / (Number(merged.reachPerDay) * 30) : 0),
          expectedContacts: Number(merged.expectedContacts ?? Number(merged.reachPerDay) * 30) || 0,
          contentCost: Number(merged.contentCost) || 0,
          conversion: Number(merged.conversion ?? merged.conversionRate) || 0,
          contactDefinition: merged.contactDefinition || '', reason: merged.reason || merged.note || '',
          source: merged.source || 'dashboard.html', verified: Boolean(merged.verified),
        }
      }) }
  } catch { return cloneDefaults() }
}

function App() {
  const [data, setData] = useState(loadData)
  const [theme, setTheme] = useState(() => localStorage.getItem('fieldnote-theme') === 'dark' ? 'dark' : 'light')
  const [page, setPage] = useState('overview')
  const [mobileNav, setMobileNav] = useState(false)
  const [saved, setSaved] = useState(true)
  const [toast, setToast] = useState('')
  const metrics = useMemo(() => calculateBusiness(data), [data])
  const scenarios = useMemo(() => calculateScenarios(data), [data])

  useEffect(() => {
    localStorage.setItem('fieldnote-business-v1', JSON.stringify(data))
    setSaved(true)
  }, [data])
  useEffect(() => {
    localStorage.setItem('fieldnote-theme', theme)
  }, [theme])
  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const update = (key, value) => { setSaved(false); setData(current => ({ ...current, [key]: value })) }
  const updateNested = (key, index, field, value) => update(key, data[key].map((item, i) => i === index ? { ...item, [field]: value } : item))
  const addTask = (title = '') => update('tasks', [{ id: crypto.randomUUID(), title, owner: '', due: '', status: 'К задаче', source: 'Своя задача' }, ...(data.tasks || [])])
  const addContentTask = (item) => {
    const title = `Подготовить: ${item.topic || item.format}`
    setData(current => ({ ...current, tasks: [{ id: crypto.randomUUID(), title, owner: '', due: item.date || '', status: 'К задаче', source: `Контент · ${item.channel}` }, ...(current.tasks || [])] }))
    setToast('Задача добавлена в список')
  }
  const exportData = () => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    link.download = 'fieldnote-business.json'; link.click(); URL.revokeObjectURL(link.href)
  }
  const importData = async event => {
    const file = event.target.files?.[0]
    if (!file || file.size > 500_000) { setToast('Файл слишком большой'); return }
    try {
      const value = JSON.parse(await file.text())
      if (!value || typeof value !== 'object' || !('price' in value)) throw new Error('invalid')
      setData({ ...cloneDefaults(), ...value }); setToast('Данные загружены')
    } catch { setToast('Не удалось прочитать JSON с моделью') }
    event.target.value = ''
  }

  const title = nav.find(item => item.id === page)?.label || 'Обзор'
  return <div className="app-shell" data-theme={theme}>
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <a className="wordmark" href="#overview" onClick={event => { event.preventDefault(); setPage('overview') }}><span className="brand-icon">f.</span><span>fieldnote<small>бизнес в фокусе</small></span></a>
      <div className="workspace-switch"><div className="workspace-avatar">Р</div><span><b>{data.projectName}</b><small>Рабочее пространство</small></span><ChevronDown size={15} /></div>
      <nav className="nav-list" aria-label="Основная навигация">{nav.map((item, index) => <div key={item.id}>{item.section && <div className="nav-section">{item.section}</div>}<button className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => { setPage(item.id); setMobileNav(false) }}><item.icon size={17} strokeWidth={1.8} /><span>{item.label}</span>{item.id === 'planfact' && <span className="nav-dot" />}</button></div>)}</nav>
      <div className="sidebar-foot"><div className="avatar-row"><div className="user-avatar">А</div><span><b>Команда</b><small>Локальное пространство</small></span><Settings2 size={16} /></div><button className="theme-toggle" type="button" onClick={() => setTheme(current => current === 'dark' ? 'light' : 'dark')} aria-pressed={theme === 'dark'}><span className="theme-toggle-icon">{theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}</span><span>{theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</span></button><div className="privacy-note"><ShieldCheck size={15} /><span>Данные хранятся на этом устройстве</span></div></div>
    </aside>
    {mobileNav && <button className="mobile-scrim" aria-label="Закрыть меню" onClick={() => setMobileNav(false)} />}
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-button menu-button" aria-label="Открыть меню" onClick={() => setMobileNav(true)}><Menu size={19} /></button><span className="breadcrumb">Рабочее место <span>/</span> {title}</span></div><div className="top-actions"><span className="save-status"><i className={saved ? 'saved' : ''} />{saved ? 'Сохранено' : 'Сохраняю…'}</span><button className="icon-button" title="Скачать копию" onClick={exportData}><ArrowDownToLine size={17} /></button><label className="icon-button import-button" title="Загрузить копию"><Upload size={16} /><input type="file" accept="application/json" onChange={importData} /></label><button className="avatar-small" title="Рабочее пространство">А</button></div></header>
      <section className="page-content">
        {page === 'overview' && <Overview data={data} metrics={metrics} scenarios={scenarios} setPage={setPage} />}
        {page === 'canvas' && <CanvasPage data={data} update={update} metrics={metrics} />}
        {page === 'channels' && <ChannelsPage data={data} update={update} updateNested={updateNested} metrics={metrics} />}
        {page === 'stock' && <StockPage data={data} update={update} />}
        {page === 'competitors' && <CompetitorsPage data={data} update={update} updateNested={updateNested} />}
        {page === 'content' && <ContentPage data={data} update={update} addContentTask={addContentTask} addTask={addTask} />}
        {page === 'planfact' && <PlanFactPage data={data} update={update} metrics={metrics} />}
        {page === 'experiments' && <ExperimentsPage data={data} update={update} />}
        {page === 'summary' && <GtmSummaryPage data={data} metrics={metrics} />}
        {page === 'ai' && <AiPage data={data} metrics={metrics} toast={setToast} updateNested={updateNested} />}
      </section>
      <footer className="page-footer"><span>FIELDNOTE <span className="footer-sep">·</span> ваш план, ваши решения</span><span>{saved ? 'Все изменения сохранены автоматически' : 'Сохранение…'}</span></footer>
    </main>
    {toast && <div className="toast" role="status"><Check size={16} />{toast}</div>}
  </div>
}

function PageHead({ eyebrow, title, description, children }) {
  return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{children && <div className="head-actions">{children}</div>}</div>
}

function Metric({ label, value, foot, tone = '', icon: Icon }) {
  return <article className={`metric-card ${tone}`}><div className="metric-top"><span>{label}</span>{Icon && <Icon size={17} strokeWidth={1.7} />}</div><strong>{value}</strong><small>{foot}</small></article>
}

function EvidenceNumber({ label, value, suffix, evidence, onValue, onEvidence, onStatus }) {
  return <div className="evidence-field"><InputField label={label} value={value} suffix={suffix} step={0.1} onChange={onValue} /><div className="evidence-row"><input aria-label={`Источник: ${label}`} value={evidence?.source || ''} placeholder="Источник" onChange={event => onEvidence(event.target.value)} /><select aria-label={`Статус: ${label}`} value={evidence?.status || 'Ориентир'} onChange={event => onStatus(event.target.value)}><option>Ориентир</option><option>Проверено</option></select></div></div>
}

function CanvasPage({ data, update }) {
  const canvas = calculateCanvas({ price: data.price, unitCost: data.unitCost, taxRate: data.taxRate, commissionRate: data.commissionRate, paymentType: data.paymentType, churnRate: data.churnRate, purchasesPerYear: data.purchasesPerYear, years: data.purchaseYears, monthlyBudget: data.monthlyMarketing, targetCustomers: data.targetCustomers })
  const sources = data.numericSources || defaultBusiness.numericSources
  const setEvidence = (key, part, value) => update('numericSources', { ...sources, [key]: { ...sources[key], [part]: value } })
  const textField = (key, label, placeholder = '') => <label className="field"><span>{label}</span><input type="text" value={data[key] || ''} placeholder={placeholder} onChange={event => update(key, event.target.value)} /></label>
  const numberField = (key, label, suffix = '') => <EvidenceNumber label={label} value={data[key]} suffix={suffix} evidence={sources[key]} onValue={value => update(key, value)} onEvidence={value => setEvidence(key, 'source', value)} onStatus={value => setEvidence(key, 'status', value)} />
  const typeLabels = [['goods', 'Разовые товары'], ['recurring', 'Обучение и абонементы'], ['events', 'События'], ['b2b', 'B2B и под заказ'], ['platform', 'Платформа, две стороны'], ['media', 'Медиа, спонсор платит']]
  return <><PageHead eyebrow="Вкладка 1 · GTM" title="Канвас проекта" description="Кому продаёте, какую ценность даёте и сколько может стоить привлечение клиента. Вводные цифры помечайте источником и статусом."><span className="ai-availability"><ShieldCheck size={14} />Прогноз · ориентиры отмечены</span></PageHead><div className="gtm-canvas-layout"><section className="panel form-panel"><div className="form-section-title"><span className="section-icon"><BriefcaseBusiness size={17} /></span><div><h2>Тип и предложение</h2><p>Выберите тип: от него зависит срок жизни клиента</p></div></div><div className="form-grid"><label className="field"><span>Тип проекта</span><select value={data.projectType || 'goods'} onChange={event => { const nextType = event.target.value; update('projectType', nextType); if (nextType === 'recurring') update('paymentType', 'recurring'); else if (data.paymentType === 'recurring') update('paymentType', 'multiple') }}>{typeLabels.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>{textField('projectName', 'Название проекта')}{textField('product', 'Продукт')}{textField('audience', data.projectType === 'media' ? 'Платящий клиент · спонсор' : 'Целевая аудитория')}{textField('customerProblem', 'Главная боль клиента', 'Пока гипотеза — подтвердить интервью')}{textField('valueProposition', 'Ценностное предложение')}{textField('differentiation', 'Чем отличаемся от конкурентов')}{textField('audienceHangouts', 'Где аудитория проводит время')}{textField('goal90', 'Цель на 90 дней')}{data.projectType === 'platform' && <><div className="field"><span>Платящая сторона</span><input value={data.payingSide || ''} placeholder="Кто оплачивает продукт?" onChange={event => update('payingSide', event.target.value)} /></div><div className="field"><span>Вторая сторона платформы</span><input value={data.secondSide || ''} placeholder="Кого ещё нужно привлечь?" onChange={event => update('secondSide', event.target.value)} /></div></>}</div><div className="form-section-title form-section-spaced"><span className="section-icon"><BarChart3 size={17} /></span><div><h2>Экономика и источники цифр</h2><p>У каждого показателя сохраните источник и отметьте ориентир или проверенный факт</p></div></div><div className="form-grid">{numberField('price', 'Цена за покупку', '₸')}{numberField('unitCost', 'Себестоимость', '₸')}{numberField('taxRate', 'Налог', '%')}{numberField('commissionRate', 'Комиссии площадки / оплаты', '%')}{numberField('monthlyMarketing', 'Маркетинговый бюджет / месяц', '₸')}{numberField('targetCustomers', 'Цель новых клиентов / месяц', 'чел.')}</div><div className="field payment-choice"><span>Как часто платит клиент</span><select value={data.paymentType || 'multiple'} onChange={event => update('paymentType', event.target.value)}><option value="multiple">Несколько раз / разовые покупки</option><option value="recurring">Регулярно</option></select></div><div className="form-grid">{data.paymentType === 'recurring' ? numberField('churnRate', 'Отток в месяц', '%') : <>{numberField('purchasesPerYear', 'Покупок в год', 'раз')}{numberField('purchaseYears', 'Сколько лет покупает', 'лет')}</>}</div><div className="canvas-formula">Маржинальная прибыль = цена − себестоимость − цена × (налог + комиссия). LTV = маржа × число покупок за срок жизни. Допустимый CAC = LTV ÷ 3. Плановый CAC = бюджет ÷ цель клиентов.</div></section><aside className="model-summary"><div className="summary-sticky"><span className="eyebrow">Расчёт канваса</span><h2>Юнит-экономика</h2><div className="summary-line"><span>Маржинальная прибыль</span><b>{money(canvas.marginProfit)}</b></div><div className="summary-line"><span>Срок жизни клиента</span><b>{canvas.lifetime === null ? '—' : `${Number(canvas.lifetime.toFixed(1))} ${data.paymentType === 'recurring' ? 'мес.' : 'покупок'}`}</b></div><div className="summary-line"><span>LTV</span><b>{money(canvas.ltv)}</b></div><div className="summary-line"><span>Допустимый CAC · LTV ÷ 3</span><b>{money(canvas.allowableCac)}</b></div><div className="summary-line"><span>Плановый CAC · бюджет ÷ цель</span><b>{money(canvas.plannedCac)}</b></div><div className={`canvas-verdict ${canvas.viable ? 'verdict-good' : canvas.viable === false ? 'verdict-bad' : ''}`}>{canvas.viable === null ? 'Заполните бюджет и цель, чтобы оценить план.' : canvas.viable ? 'План реалистичен по заданным цифрам.' : 'На клиента тратите больше допустимого CAC.'}</div><div className="summary-tip"><CircleHelp size={15} /><span>Числа без внешнего подтверждения остаются «Ориентир». Пустое или нулевое деление показывается как «—».</span></div></div></aside></div><div className="source-note"><ShieldCheck size={15} /><span>Тип бизнеса выбран как «разовые товары» по модели перепродажи. Повторные покупки пока не подтверждены; частота и срок оставлены ориентировочными.</span></div><ProjectEvidence data={data} /></>
}

function ProjectEvidence({ data }) {
  const market = data.marketEvidence || defaultBusiness.marketEvidence
  const research = data.customerResearch || defaultBusiness.customerResearch
  const monthlyCosts = data.operatingCosts || defaultBusiness.operatingCosts
  const launchCosts = data.startupCosts || defaultBusiness.startupCosts
  const unitCosts = [
    { name: 'Закупка у поставщика', amount: data.purchaseCost, source: 'Pinduoduo · цену перепроверить перед заказом' },
    { name: 'Доставка до продавца', amount: data.deliveryCost, source: 'Расчётное допущение' },
    { name: 'Упаковка', amount: data.packagingCost, source: 'OfficeSpace' },
    { name: 'Резерв на брак и бой', amount: data.damageCost, source: 'Допущение команды · около 10% закупки' },
  ]
  const monthlyTotal = monthlyCosts.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const launchTotal = launchCosts.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const actuals = data.actuals || {}
  const actualsSummary = Number(actuals.sales) > 0 || Number(actuals.revenue) > 0 || Number(actuals.adSpend) > 0
    ? `В разделе «План-факт» уже внесены данные за ${actuals.period || 'указанный период'}: ${integer(actuals.sales)} продаж, выручка ${money(actuals.revenue)}, реклама ${money(actuals.adSpend)}.`
    : 'Фактические продажи и расходы в план-факт пока не внесены.'
  const scenarios = [
    { label: 'Запуск', units: data.launchSales },
    { label: 'Средний месяц', units: data.averageSales },
    { label: 'Лучший месяц', units: data.bestSales },
  ]
  const unitMargin = calculateBusiness(data).unitMargin
  return <section className="panel project-evidence">
    <div className="panel-heading"><div><h2>Данные проекта из практических работ</h2><p>Рыночные оценки, интервью, финансовый план и роли команды собраны из исходных файлов</p></div><span className="badge">Источники указаны</span></div>
    <div className="evidence-subsection"><h3>Рынок и покупатели</h3><div className="evidence-stats">
      <div><span>Молодёжь Алматы, 14–35 лет</span><b>{integer(market.youth)}</b></div>
      <div><span>Доля жителей города</span><b>{market.youthShare}%</b></div>
      <div><span>Студенты вузов Алматы</span><b>{integer(market.students)}</b></div>
      <div><span>Рекламная аудитория Instagram в Казахстане</span><b>{(market.instagramReachKz / 1000000).toFixed(1)} млн</b></div>
      <div><span>Охват Instagram среди взрослых</span><b>{market.instagramAdultReachPercent}%</b></div>
      <div><span>Действующие субъекты бизнеса в Алматы</span><b>{integer(market.businesses)}</b></div>
    </div><p className="evidence-source">{market.source}. {market.note}</p></div>
    <div className="evidence-subsection"><h3>Что показали интервью</h3><p className="panel-note">{research.liveInterviews} живых интервью: {research.giftBuyers} покупателя подарков и {research.selfBuyers} покупателя для себя; отдельно {research.aiPersonas} ИИ-персон. Ответы ИИ-персон не считаются подтверждением фактов.</p><div className="insight-grid">{research.insights.map(item => <article className="insight-card" key={item.label}><div><b>{item.label}</b><span className={item.status === 'Подтверждено интервью' ? 'insight-confirmed' : 'insight-hypothesis'}>{item.status}</span></div><p>{item.evidence}</p></article>)}</div><p className="evidence-source">{research.source}</p></div>
    <div className="evidence-stats economics-stats">
      <div><span>Цена за изделие</span><b>{money(data.price)}</b></div>
      <div><span>Единиц в заказе / средний чек</span><b>1 / {money(data.price)}</b></div>
      <div><span>Наценка / валовая маржа</span><b>168,46% / 62,75%</b></div>
      <div><span>Налог с продажи</span><b>{money(Number(data.price) * Number(data.taxRate) / 100)} · {data.taxRate}%</b></div>
      <div><span>Маржинальная прибыль после налога</span><b>{money(unitMargin)}</b></div>
      <div><span>Плановая мощность</span><b>{integer(data.capacity)} изделий / месяц</b></div>
    </div>
    <div className="evidence-tables"><div className="evidence-subsection"><h3>Себестоимость одного изделия</h3><div className="table-scroll"><table className="data-table"><thead><tr><th>Статья</th><th>Сумма</th></tr></thead><tbody>{unitCosts.map(item => <tr key={item.name}><td>{item.name}<small className="evidence-source">{item.source}</small></td><td>{money(item.amount)}</td></tr>)}<tr className="evidence-total"><td>Полная себестоимость</td><td>{money(unitCosts.reduce((sum, item) => sum + Number(item.amount || 0), 0))}</td></tr></tbody></table></div></div>
      <div className="evidence-subsection"><h3>Постоянные расходы · в месяц</h3><div className="table-scroll"><table className="data-table"><thead><tr><th>Статья</th><th>Сумма</th></tr></thead><tbody>{monthlyCosts.map(item => <tr key={item.name}><td>{item.name}</td><td>{money(item.amount)}</td></tr>)}<tr className="evidence-total"><td>Всего OPEX</td><td>{money(monthlyTotal)}</td></tr></tbody></table></div></div>
      <div className="evidence-subsection"><h3>Вложения до запуска</h3><div className="table-scroll"><table className="data-table"><thead><tr><th>Статья</th><th>Сумма</th></tr></thead><tbody>{launchCosts.map(item => <tr key={item.name}><td>{item.name}{item.note && <small className="evidence-source">{item.note}</small>}</td><td>{money(item.amount)}</td></tr>)}<tr className="evidence-total"><td>Всего CAPEX</td><td>{money(launchTotal)}</td></tr></tbody></table></div></div></div>
    <div className="evidence-subsection"><h3>Сценарии продаж и запуск</h3><div className="table-scroll"><table className="data-table"><thead><tr><th>Сценарий</th><th>Изделий в месяц</th><th>Результат по модели</th></tr></thead><tbody>{scenarios.map(item => <tr key={item.label}><td>{item.label}</td><td>{integer(item.units)}</td><td>{money(Number(item.units) * unitMargin - Number(data.monthlyOpex))}</td></tr>)}</tbody></table></div><p className="panel-note">Маржинальная прибыль — {money(unitMargin)} с изделия; точка безубыточности — {integer(Math.ceil(Number(data.monthlyOpex) / unitMargin))} изделий и {money(data.firstMonthRevenueBreakEven)} выручки. План первой партии — 100 изделий; это план вложений, не подтверждённый остаток на складе.</p><p className="panel-note">При скидке {data.discountScenario.percent}% цена составит {money(data.discountScenario.price)}; чтобы сохранить прежний вклад до налога, нужен примерно в {data.discountScenario.volumeMultiple.toFixed(2)} раза больший объём. Расчётная потребность в деньгах на запуск и три месяца — {money(data.fundingNeed)}.</p></div>
    <div className="evidence-subsection"><h3>Команда и ответственность</h3><div className="team-grid">{(data.team || []).map(person => <article className="team-card" key={person.name}><b>{person.name}</b><span>{person.role}</span><p>{person.responsibilities}</p></article>)}</div><p className="evidence-source">Состав и исходные роли — Практическое задание №1. В бизнес-модели перепродажи управление производством заменено контролем поставщиков и качества готовой партии.</p></div>
    <p className="evidence-source">Основание: Практические задания №1–4, «Словарь проекта» и файл финансовой модели. {actualsSummary} Реальный складской остаток в материалах не указан, поэтому план первой партии не показан как товар на складе.</p>
  </section>
}

function Overview({ data, metrics, scenarios, setPage }) {
  const perf = data.actuals || { sales: 0, revenue: 0, adSpend: 0, period: '' }
  const breakEvenProgress = Math.min(100, Math.max(0, metrics.breakEvenUnits ? Number(data.averageSales) / metrics.breakEvenUnits * 100 : 0))
  return <>
    <PageHead eyebrow="Рабочий обзор" title="Планируйте с ясностью." description="Одна рабочая среда для стратегии, экономики и ежедневных решений."><button className="button button-outline" onClick={() => window.print()}><FileText size={16} />Скачать отчёт</button><button className="button button-dark" onClick={() => setPage('canvas')}><Plus size={16} />Настроить модель</button></PageHead>
    <div className="welcome-band"><div className="welcome-mark"><TrendingUp size={21} /></div><div><b>{data.product}</b><span>{data.businessStatus || 'План проекта собран из практических работ; прогнозы и неподтверждённые данные отмечены отдельно.'}</span></div><button onClick={() => setPage('canvas')} className="text-link">Открыть модель <ArrowUpRight size={15} /></button></div>
    <div className="metrics-grid"><Metric label="Маржа с продажи" value={money(metrics.unitMargin)} foot={`${(metrics.marginRate * 100).toFixed(1)}% от цены · после налога`} tone="metric-green" icon={TrendingUp} /><Metric label="Точка безубыточности" value={`${integer(metrics.breakEvenUnits)} шт.`} foot="При текущих ежемесячных расходах" icon={Target} /><Metric label="Плановая прибыль" value={money(metrics.monthlyProfit)} foot={`${integer(data.averageSales)} продаж · средний месяц`} tone={metrics.monthlyProfit >= 0 ? 'metric-green' : 'metric-rose'} icon={BarChart3} /><Metric label="Плановый CAC" value={money(metrics.targetCac)} foot={`Из ${integer(data.targetCustomers)} клиентов в месяц`} icon={Users} /></div>
    <DecisionChart title="Продажи: факт, план и предел" subtitle="Текущий месяц, средний план и доступная мощность" rows={[{ label: `Факт · ${perf.period || 'период'}`, value: Number(perf.sales) || 0, tone: 'chart-amber' }, { label: 'План · месяц', value: Number(data.averageSales) || 0 }, { label: 'Мощность', value: Number(data.capacity) || 0, tone: 'chart-soft' }]} formatValue={integer} suffix=" шт." />
    <div className="overview-grid"><section className="panel forecast-panel"><div className="panel-heading"><div><h2>Три сценария</h2><p>Как меняется результат при разном количестве продаж</p></div><button className="subtle-link" onClick={() => setPage('canvas')}>Изменить вводные <ArrowUpRight size={14} /></button></div><div className="scenario-list">{scenarios.map((item, index) => { const width = Math.max(3, Math.min(100, item.sales / Math.max(1, data.capacity) * 100)); return <div className="scenario-row" key={item.key}><div className="scenario-title"><span>{item.label}</span><b>{integer(item.sales)} <small>продаж</small></b></div><div className="bar-track"><i style={{ width: `${width}%` }} className={`bar-fill bar-${index}`} /></div><strong className={item.profit >= 0 ? 'text-positive' : 'text-negative'}>{money(item.profit)}</strong></div> })}</div><div className="panel-note"><CircleHelp size={15} />Расчёт учитывает закупку, налог и OPEX; суммы основаны на введённых плановых продажах.</div></section>
    <section className="panel break-panel"><div className="panel-heading"><div><h2>Путь к нулю</h2><p>Безубыточность по среднему плану</p></div><span className="ring-icon"><Target size={17} /></span></div><div className="break-number"><strong>{integer(data.averageSales)}</strong><span>из {integer(metrics.breakEvenUnits)} продаж</span></div><div className="progress-track"><i style={{ width: `${breakEvenProgress}%` }} /></div><div className="break-meta"><span>Осталось до точки ноль</span><b>{integer(Math.max(0, metrics.breakEvenUnits - Number(data.averageSales)))} шт.</b></div><button className="panel-bottom-link" onClick={() => setPage('planfact')}>Обновить фактический результат <ArrowUpRight size={15} /></button></section></div>
    <div className="lower-grid"><section className="panel lower-panel"><div className="panel-heading"><div><h2>Результат периода</h2><p>Фактические данные · {perf.period || 'текущий месяц'}</p></div><button className="small-edit" onClick={() => setPage('planfact')}>Внести факт</button></div><div className="actual-preview"><div><span>Выручка</span><b>{money(perf.revenue)}</b></div><div><span>Продажи</span><b>{integer(perf.sales)} <small>шт.</small></b></div><div><span>Расход на рекламу</span><b>{money(perf.adSpend)}</b></div></div></section><section className="panel lower-panel"><div className="panel-heading"><div><h2>Следующие шаги</h2><p>Контент превращается в назначенные задачи</p></div><CalendarDays size={17} className="muted-icon" /></div><div className="quick-links"><button onClick={() => setPage('content')}><span className="quick-icon"><ClipboardList size={16} /></span><span><b>План и задачи</b><small>{(data.tasks || []).filter(task => task.status !== 'Готово').length} открытых задач</small></span><ArrowUpRight size={15} /></button><button onClick={() => setPage('ai')}><span className="quick-icon quick-ai"><Sparkles size={16} /></span><span><b>Спросить ИИ</b><small>Анализ по данным вашего проекта</small></span><ArrowUpRight size={15} /></button></div></section></div>
    <div className="source-note"><ShieldCheck size={15} /><span>Исходные цифры перенесены из вашей модели. Прогнозы — расчётные ориентиры, а не подтверждённые результаты.</span></div>
  </>
}

function InputField({ label, value, onChange, type = 'number', suffix, placeholder, min = 0, step = 1 }) {
  return <label className="field"><span>{label}</span><div className="input-wrap"><input type={type} min={type === 'number' ? min : undefined} step={step} value={value ?? ''} placeholder={placeholder} onChange={event => onChange(type === 'number' ? (event.target.value === '' ? 0 : Number(event.target.value)) : event.target.value)} />{suffix && <i>{suffix}</i>}</div></label>
}

function ChannelsPage({ data, update, updateNested }) {
  const canvas = calculateCanvas({ price: data.price, unitCost: data.unitCost, taxRate: data.taxRate, commissionRate: data.commissionRate, paymentType: data.paymentType, churnRate: data.churnRate, purchasesPerYear: data.purchasesPerYear, years: data.purchaseYears, monthlyBudget: data.monthlyMarketing, targetCustomers: data.targetCustomers })
  const results = evaluateChannels(data.channels, { ...canvas, targetCustomers: data.targetCustomers })
  const totalSpend = results.reduce((sum, row) => sum + row.expenses, 0)
  const totalCustomers = results.reduce((sum, row) => sum + (row.customers || 0), 0)
  const weightedCac = totalCustomers > 0 ? totalSpend / totalCustomers : null
  const add = () => update('channels', [...data.channels, { name: 'Новый канал', model: 'free', budget: 0, costPerContact: 0, expectedContacts: 0, contentCost: 0, conversion: 0, contactDefinition: '', reason: '', source: '', verified: false, actualContacts: '', actualCustomers: '', actualExpenses: '' }])
  const options = ['Вирусный маркетинг','PR','Нестандартный PR','Поисковая реклама','Соцсети и баннерная реклама','Офлайн-реклама','SEO','Контент-маркетинг','Email- и мессенджер-рассылки','Инженерия как маркетинг','Блогеры и нишевые каналы','Партнёрства','Прямые продажи','Партнёрские программы','Готовые площадки · Kaspi / 2GIS / OLX','Выставки и ярмарки','Офлайн-мероприятия','Выступления','Сообщество']
  return <><PageHead eyebrow="Вкладка 3 · GTM" title="Каналы привлечения" description="Выберите 3–5 каналов. Сравнивайте воронку, прогнозный CAC и факт запуска, затем отмечайте лучший по правилу GTM."><button className="button button-dark" disabled={data.channels.length >= 5} onClick={add}><Plus size={16} />Добавить канал</button></PageHead><datalist id="traction-channels">{options.map(option => <option key={option} value={option} />)}</datalist><div className="channel-summary"><div><span>Плановые расходы / бюджет</span><b>{money(totalSpend)} <small>/ {money(data.monthlyMarketing)}</small></b></div><div><span>Прогноз клиентов / цель</span><b>{integer(totalCustomers)} <small>/ {integer(data.targetCustomers)}</small></b></div><div><span>Средний CAC по каналам</span><b>{money(weightedCac)}</b></div></div><DecisionChart title="Прогноз заказов по каналам" subtitle="Расчёт по цене контакта и конверсии; цель — 34 клиента в месяц" rows={results.map(row => ({ label: row.name, value: row.customers || 0, tone: row.isBest ? '' : 'chart-soft' }))} formatValue={value => value.toFixed(1)} suffix=" / мес." /><div className="research-note"><Target size={18} /><div><b>Правило выбора лучшего</b><span>Сначала канал должен давать минимум 25% цели по клиентам. Из прошедших порог бесплатный канал выигрывает; иначе выбирается наибольшее LTV ÷ CAC. Цифры из исходной модели отмечены как ориентиры.</span></div></div><div className="channel-list">{data.channels.map((item, index) => { const row = results[index]; return <article className={'panel channel-card ' + (row.isBest ? 'best-channel-card' : '')} key={index}><div className="channel-card-head"><div className="channel-num">{String(index + 1).padStart(2, '0')}</div><label className="field channel-name"><span>Канал из списка Traction</span><input list="traction-channels" value={item.name} onChange={event => updateNested('channels', index, 'name', event.target.value)} /></label><label className="field channel-model-select"><span>Модель</span><select value={item.model || 'free'} onChange={event => updateNested('channels', index, 'model', event.target.value)}><option value="paid">Платный</option><option value="free">Бесплатный</option></select></label>{data.channels.length > 3 && <button className="icon-button remove-button" aria-label="Удалить канал" onClick={() => update('channels', data.channels.filter((_, i) => i !== index))}><Trash2 size={14} /></button>}{row.isBest && <span className="best-chip"><Check size={13} />Лучший канал</span>}</div><div className="channel-inputs">{item.model === 'paid' ? <><InputField label="Бюджет / мес." suffix="₸" value={item.budget ?? item.monthlyBudget} onChange={value => updateNested('channels', index, 'budget', value)} /><InputField label="Цена контакта" suffix="₸" value={item.costPerContact} onChange={value => updateNested('channels', index, 'costPerContact', value)} /></> : <><InputField label="Ожидаемые контакты / мес." value={item.expectedContacts} onChange={value => updateNested('channels', index, 'expectedContacts', value)} /><InputField label="Расходы на контент" suffix="₸" value={item.contentCost} onChange={value => updateNested('channels', index, 'contentCost', value)} /></>}<InputField label="Конверсия контакта" suffix="%" step={0.1} value={item.conversion ?? item.conversionRate} onChange={value => updateNested('channels', index, 'conversion', value)} /><div className="channel-result"><span>Контакты → клиенты → CAC</span><b>{row.contacts === null ? '—' : integer(row.contacts)} → {row.customers === null ? '—' : row.customers.toFixed(2)} → {money(row.cac)}</b><small>LTV ÷ CAC: {row.signal === 'free' ? 'Бесплатный' : row.ltvToCac == null ? '—' : row.ltvToCac.toFixed(1)}</small></div><div className={'traffic-light light-' + row.signal}>{row.signal === 'green' ? 'Окупится' : row.signal === 'yellow' ? 'Спорно' : row.signal === 'red' ? 'В убыток' : row.signal === 'free' ? 'Бесплатный' : 'Нет данных'}</div></div><div className="form-grid channel-meta-grid">{data.projectType === 'platform' && <InputField type="text" label="Сторона платформы" value={item.side || ''} onChange={value => updateNested('channels', index, 'side', value)} />}<InputField type="text" label="Что считаем контактом" placeholder="Например, переход в магазин" value={item.contactDefinition || ''} onChange={value => updateNested('channels', index, 'contactDefinition', value)} /><InputField type="text" label="Почему выбран канал" value={item.reason || ''} onChange={value => updateNested('channels', index, 'reason', value)} /><InputField type="text" label="Источник цифр" value={item.source || ''} onChange={value => updateNested('channels', index, 'source', value)} /><label className="verify-toggle"><input type="checkbox" checked={Boolean(item.verified)} onChange={event => updateNested('channels', index, 'verified', event.target.checked)} /><span><b>{item.verified ? 'Проверено' : 'Ориентир'}</b><small>Отметьте после проверки источника</small></span></label></div><details className="channel-fact"><summary>Внести факт после запуска</summary><div className="channel-inputs"><InputField label="Факт контактов" value={item.actualContacts ?? ''} onChange={value => updateNested('channels', index, 'actualContacts', value)} /><InputField label="Факт клиентов" value={item.actualCustomers ?? ''} onChange={value => updateNested('channels', index, 'actualCustomers', value)} /><InputField label="Факт расходов" suffix="₸" value={item.actualExpenses ?? ''} onChange={value => updateNested('channels', index, 'actualExpenses', value)} /></div></details><div className="channel-disclaimer"><CircleHelp size={14} />Контакты = бюджет ÷ цена контакта (платный) или ввод вручную (бесплатный). Прогноз клиентов = контакты × конверсия.</div></article> })}</div><div className="source-note"><span>Сумма расходов {totalSpend <= Number(data.monthlyMarketing) ? 'не превышает' : 'превышает'} заданный бюджет на {money(Math.abs(totalSpend - Number(data.monthlyMarketing)))}. Прогноз клиентов {totalCustomers >= Number(data.targetCustomers) ? 'достигает' : 'ниже'} цели.</span></div></>
}

function blankCompetitorPost() {
  return { date: '', link: '', likes: null, comments: null, saves: null, reposts: null }
}

function CompetitorsPage({ data, update }) {
  const emptyPosts = () => Array.from({ length: 5 }, blankCompetitorPost)
  const rows = (data.competitors || []).map(item => ({
    competitor: item.competitor || item.name || '', link: item.link || '', channel: item.channel || '', format: item.format || '',
    followers: item.followers ?? 0, reactions: Array.isArray(item.reactions) ? item.reactions : [],
    ...(Array.isArray(item.posts) ? { posts: item.posts } : {}),
    offer: item.offer || '', date: item.date || '', verified: Boolean(item.verified), known: item.known || item.notes || '',
  }))
  const analysis = analyzeCompetitorFormats(rows)
  const edit = (index, key, value) => update('competitors', rows.map((row, i) => i === index ? { ...row, [key]: value } : row))
  const editPost = (rowIndex, postIndex, key, value) => {
    const current = rows[rowIndex].posts?.length === 5 ? rows[rowIndex].posts : emptyPosts()
    edit(rowIndex, 'posts', current.map((post, index) => index === postIndex ? { ...post, [key]: value } : post))
  }
  const add = () => update('competitors', [...rows, { competitor: '', link: '', channel: 'Instagram', format: '', followers: 0, reactions: [], posts: emptyPosts(), offer: '', date: '', verified: false, known: '' }])
  const remove = index => update('competitors', rows.filter((_, i) => i !== index))
  const fields = [['likes', 'Лайки'], ['comments', 'Комментарии'], ['saves', 'Сохранения'], ['reposts', 'Репосты']]
  return <>
    <PageHead eyebrow="Вкладка 2 · GTM" title="Конкурентная разведка" description="Сравнивайте одинаковые форматы по пяти последним публикациям. ER рассчитывается автоматически, только когда заполнены все четыре вида реакций по каждому посту."><button className="button button-dark" onClick={add}><Plus size={16} />Добавить наблюдение</button></PageHead>
    <div className="research-note"><ShieldCheck size={18} /><div><b>Формулы ER</b><span>ER поста = (лайки + комментарии + сохранения + репосты) ÷ подписчики × 100%. ER формата = среднее ER пяти последних постов этого формата. Введите пять публикаций одного формата; закреплённые и рекламные посты исключите.</span></div></div>
    <div className="research-note er-privacy-note"><CircleHelp size={18} /><div><b>Как учтены скрытые счётчики</b><span>Instagram не показывает посетителям сохранения чужих публикаций и часть репостов. Для полноты учебной матрицы они рассчитаны по допущению, которое описано в поле ограничений ниже; исходные видимые значения оставлены без изменений.</span></div></div>
    <DecisionChart title="Вовлечённость по форматам" subtitle="Средний ER пяти постов для каждого формата" rows={analysis.formats.map(item => ({ label: item.format, value: item.averageEr, tone: item.group === 'Взять и усилить' ? '' : 'chart-soft' }))} formatValue={value => value.toFixed(2)} suffix="%" />
    <div className="panel methodology-extra"><InputField type="text" label="Что не удалось узнать / ограничения" placeholder="Ограничения источников и методики" value={data.competitorUnknowns || 'Пока не исследовано'} onChange={value => update('competitorUnknowns', value)} /></div>
    <section className="panel content-panel"><div className="panel-heading"><div><h2>Таблица наблюдений</h2><p>Одна строка — конкурент, канал и формат публикаций</p></div><span className="task-count">Общее среднее ER: {analysis.overallAverage === null ? '—' : analysis.overallAverage.toFixed(2) + '%'} · {analysis.rowCount} расчётов</span></div>
      <div className="table-scroll"><table className="data-table competitor-table"><thead><tr><th>Конкурент</th><th>Ссылка</th><th>Канал</th><th>Формат</th><th>Подписчики</th><th>Пять публикаций</th><th>ER формата</th><th>Акция / оффер</th><th>Собрано</th><th>Проверено</th><th>Что известно / заметки</th><th /></tr></thead><tbody>{rows.map((row, index) => {
        const posts = row.posts?.length === 5 ? row.posts : emptyPosts()
        const complete = posts.filter(post => calculatePostEr(post, row.followers) !== null).length
        const observed = posts.filter(post => post.date || post.link || fields.some(([key]) => post[key] !== null && post[key] !== undefined && post[key] !== '')).length
        const formatEr = calculateFormatEr(row)
        const oldReactions = !row.posts && row.reactions.length === 5 ? row.reactions.join(', ') : ''
        return <tr key={index}><td><input value={row.competitor} placeholder="Название" onChange={event => edit(index, 'competitor', event.target.value)} /></td><td><input type="url" value={row.link} placeholder="URL" onChange={event => edit(index, 'link', event.target.value)} /></td><td><input value={row.channel} placeholder="Instagram" onChange={event => edit(index, 'channel', event.target.value)} /></td><td><input value={row.format} placeholder="Карусель / Reels" onChange={event => edit(index, 'format', event.target.value)} /></td><td><input type="number" min="0" value={row.followers} onChange={event => edit(index, 'followers', Number(event.target.value))} /></td><td><details className="post-metrics"><summary>{observed}/5 наблюдений · ER доступен для {complete}/5{oldReactions && <small>Старые реакции: {oldReactions}</small>}</summary><div className="post-metrics-grid">{posts.map((post, postIndex) => <article className="post-metric-card" key={postIndex}><b>Пост {postIndex + 1}</b><label>Дата<input type="date" value={post.date || ''} onChange={event => editPost(index, postIndex, 'date', event.target.value)} /></label><label>Ссылка<input type="url" value={post.link || ''} placeholder="Ссылка на пост" onChange={event => editPost(index, postIndex, 'link', event.target.value)} /></label>{fields.map(([key, label]) => <label key={key}>{label}<input type="number" min="0" step="1" value={post[key] ?? ''} placeholder="Нет данных" onChange={event => editPost(index, postIndex, key, event.target.value === '' ? null : Number(event.target.value))} /></label>)}<small>ER поста: {calculatePostEr(post, row.followers) === null ? 'Недостаточно данных' : calculatePostEr(post, row.followers).toFixed(2) + '%'}</small></article>)}</div></details></td><td>{formatEr === null ? <span className="er-missing">Недостаточно данных</span> : formatEr.toFixed(2) + '%'}</td><td><input value={row.offer} placeholder="Оффер из источника" onChange={event => edit(index, 'offer', event.target.value)} /></td><td><input type="date" value={row.date} onChange={event => edit(index, 'date', event.target.value)} /></td><td><input aria-label="Проверено" type="checkbox" checked={row.verified} onChange={event => edit(index, 'verified', event.target.checked)} /></td><td><input value={row.known} placeholder="Что удалось подтвердить" onChange={event => edit(index, 'known', event.target.value)} /></td><td><button className="row-action" aria-label="Удалить строку" onClick={() => remove(index)}><Trash2 size={14} /></button></td></tr>
      })}</tbody></table></div>
    </section>
    <section className="panel format-matrix-panel"><div className="panel-heading"><div><h2>Сводка по форматам</h2><p>Среднее ER по пяти публикациям каждого формата</p></div></div><div className="table-scroll"><table className="data-table matrix-table"><thead><tr><th>Формат</th><th>Среднее ER формата</th><th>Используют конкуренты</th><th>Группа</th></tr></thead><tbody>{analysis.formats.map(item => <tr key={item.format}><td>{item.format}</td><td>{item.averageEr.toFixed(2)}%</td><td>{item.competitorCount} / {analysis.competitorCount} · {(item.share * 100).toFixed(0)}%</td><td><span className={'badge ' + (item.group === 'Взять и усилить' ? '' : item.group === 'Не копировать' ? 'red' : 'warn')}>{item.group}</span></td></tr>)}</tbody></table>{analysis.formats.length === 0 && <div className="empty-state">Для матрицы пока нет пяти заполненных публикаций одного формата.</div>}</div></section>
    <p className="source-note">ER поста и формата рассчитаны по пяти значениям. Расчётные счётчики используют допущение из поля ограничений и не являются публичными счётчиками Instagram.</p>
  </>
}

function ContentPage({ data, update, addContentTask, addTask }) {
  const list = data.contentPlan || []
  const tasks = data.tasks || []
  const updatePlan = (index, key, value) => update('contentPlan', list.map((item,i) => i === index ? { ...item, [key]: value } : item))
  const addItem = () => update('contentPlan', [...list, { id: crypto.randomUUID(), phase: 'Тест', week: 'Неделя 1', channel: data.channels[0]?.name || '', format: '', topic: '', offer: '', cta: '', metric: '', budget: 0, fact: '', deadline: '', status: 'Ориентир' }])
  const seedPlan = () => update('contentPlan', create90DayPlan(data.channels, data))
  const copyPrompt = async () => {
    const prompt = 'Составь план GTM на 90 дней для ' + data.product + '. Недели 1–4: каждый канал каждую неделю, небольшой бюджет и поле факта. Недели 5–8: усилить каналы с результатом не хуже прогноза. Недели 9–12: масштаб и удержание. Укажи формат, тему, оффер, CTA, измеримую метрику и бюджет. Не выдавай ориентиры за факты.'
    try { await navigator.clipboard.writeText(prompt) } catch {}
  }
  const updateTask = (id,key,value) => update('tasks',tasks.map(task => task.id === id ? { ...task,[key]:value } : task))
  return <><PageHead eyebrow="Вкладка 5 · GTM" title="Контент-план на 90 дней" description="Первые четыре недели — тест каждого канала. Затем усиливайте подтверждённое и масштабируйте то, что работает."><div className="head-actions"><button className="button button-outline" onClick={copyPrompt}>Скопировать запрос для ИИ</button><button className="button button-outline" onClick={addItem}><Plus size={15} />Добавить строку</button><button className="button button-dark" onClick={seedPlan}>Собрать черновик 90 дней</button></div></PageHead><section className="research-note"><CalendarDays size={18} /><div><b>Три этапа стратегии</b><span>Недели 1–4: тест всех каналов на небольшом бюджете и внесение факта. Недели 5–8: перенос бюджета в каналы, где факт не хуже прогноза. Недели 9–12: масштабирование и удержание.</span></div></section><DecisionChart title="Ритм на 90 дней" subtitle="18 действий: тест, усиление и масштабирование" rows={[{ label: "Недели 1–4 · тест", value: list.filter(item => item.phase === "Тест").length }, { label: "Недели 5–8 · усиление", value: list.filter(item => item.phase === "Усиление").length, tone: "chart-amber" }, { label: "Недели 9–12 · масштаб", value: list.filter(item => item.phase === "Масштаб и удержание").length, tone: "chart-soft" }]} formatValue={value => `${integer(value)} ${value === 1 ? "действие" : value < 5 ? "действия" : "действий"}`} /><section className="panel content-panel"><div className="panel-heading"><div><h2>План по каналам</h2><p>Недели 1–4: по каждой неделе на каждый канал · позже по этапам на канал</p></div><span className="task-count">{list.length} строк</span></div><div className="table-scroll"><table className="data-table plan-table"><thead><tr><th>Этап / неделя</th><th>Канал</th><th>Формат</th><th>Тема</th><th>Оффер</th><th>CTA</th><th>Цель по метрике</th><th>Бюджет</th><th>Факт</th><th>Срок</th><th>Статус</th><th>Задача</th></tr></thead><tbody>{list.map((item,index)=><tr key={item.id || index}><td><input value={item.week || item.phase || ''} onChange={event=>updatePlan(index,'week',event.target.value)} /></td><td><input value={item.channel || ''} onChange={event=>updatePlan(index,'channel',event.target.value)} /></td><td><input value={item.format || ''} onChange={event=>updatePlan(index,'format',event.target.value)} /></td><td><input className="topic-input" value={item.topic || ''} onChange={event=>updatePlan(index,'topic',event.target.value)} /></td><td><input value={item.offer || ''} onChange={event=>updatePlan(index,'offer',event.target.value)} /></td><td><input value={item.cta || ''} onChange={event=>updatePlan(index,'cta',event.target.value)} /></td><td><input className="metric-input" value={item.metric || ''} onChange={event=>updatePlan(index,'metric',event.target.value)} /></td><td><input type="number" value={item.budget || 0} onChange={event=>updatePlan(index,'budget',Number(event.target.value))} /></td><td><input value={item.fact || ''} placeholder="После запуска" onChange={event=>updatePlan(index,'fact',event.target.value)} /></td><td><input type="date" value={item.deadline || ''} onChange={event=>updatePlan(index,'deadline',event.target.value)} /></td><td><select value={item.status || 'Ориентир'} onChange={event=>updatePlan(index,'status',event.target.value)}><option>Ориентир</option><option>В работе</option><option>Готово</option><option>Проверено</option></select></td><td><button className="row-action" aria-label="Создать задачу из плана" onClick={()=>addContentTask({ ...item,date:item.deadline })}><Plus size={15} /></button></td></tr>)}</tbody></table></div></section><section className="panel tasks-panel"><div className="panel-heading"><div><h2>Командные задачи</h2><p>Назначайте ответственного и срок прямо из контент-плана</p></div><button className="button button-outline" onClick={()=>addTask()}><Plus size={14} />Новая задача</button></div><div className="task-list">{tasks.map(task=><article className="task-row" key={task.id}><button className="task-check" aria-label="Отметить задачу готовой" onClick={()=>updateTask(task.id,'status',task.status==='Готово'?'В работе':'Готово')}>{task.status==='Готово'&&<Check size={14}/>}</button><div className="task-main"><input className="task-title" aria-label="Название задачи" value={task.title} onChange={event=>updateTask(task.id,'title',event.target.value)}/><small>{task.source||'Своя задача'}</small></div><label className="task-assignee"><Users size={14}/><input aria-label="Ответственный" value={task.owner||''} placeholder="Ответственный" onChange={event=>updateTask(task.id,'owner',event.target.value)}/></label><label className="task-date"><CalendarDays size={14}/><input aria-label="Срок задачи" type="date" value={task.due||''} onChange={event=>updateTask(task.id,'due',event.target.value)}/></label><select aria-label="Статус задачи" value={task.status||'К задаче'} onChange={event=>updateTask(task.id,'status',event.target.value)}><option>К задаче</option><option>В работе</option><option>Готово</option></select></article>)}</div>{tasks.length===0&&<div className="empty-state">Создайте задачу из строки плана.</div>}</section></>
}

function PlanFactPage({ data, update, metrics }) {
  const actual = data.actuals || { sales: 0, revenue: 0, adSpend: 0, period: '' }
  const setActual = (key, value) => update('actuals', { ...actual, [key]: value })
  const planSales = Number(data.averageSales) || 0
  const salesDelta = planSales ? (Number(actual.sales) - planSales) / planSales * 100 : null
  const actualCac = Number(actual.sales) > 0 ? Number(actual.adSpend) / Number(actual.sales) : null
  const advice = Number(actual.sales) === 0 ? 'Добавьте факт за период, чтобы получить рекомендацию.' : actualCac !== null && actualCac > metrics.targetCac ? 'Изменить: стоимость привлечения выше целевого CAC. Проверьте аудиторию, предложение и конверсию до увеличения бюджета.' : salesDelta >= 0 ? 'Продолжить: продажи идут по плану или выше. Зафиксируйте, что сработало, и меняйте бюджет постепенно.' : 'Проверить: продажи ниже плана. Найдите этап воронки с просадкой и проведите короткий тест перед остановкой канала.'
  return <><PageHead eyebrow="Управленческий ритм" title="План-факт и решения" description="Сравните ожидания с результатом. Рекомендации основаны только на введённых вами цифрах."><span className="period-chip"><CalendarDays size={15} />{actual.period || 'Период не выбран'}</span></PageHead><DecisionChart title="Продажи: план и факт" subtitle={`Период ${actual.period || "не выбран"}`} rows={[{ label: "План", value: planSales }, { label: "Факт", value: Number(actual.sales) || 0, tone: "chart-amber" }]} formatValue={integer} suffix=" шт." /><div className="planfact-grid"><section className="panel actual-form"><div className="panel-heading"><div><h2>Факт за период</h2><p>Введите данные из учёта, кабинета или CRM</p></div><Activity size={18} className="muted-icon" /></div><div className="form-grid"><InputField label="Отчётный месяц" type="month" value={actual.period} onChange={value => setActual('period', value)} /><InputField label="Количество продаж" value={actual.sales} onChange={value => setActual('sales', value)} /><InputField label="Фактическая выручка" suffix="₸" value={actual.revenue} onChange={value => setActual('revenue', value)} /><InputField label="Расход на продвижение" suffix="₸" value={actual.adSpend} onChange={value => setActual('adSpend', value)} /></div><div className="comparison-row"><div><span>План продаж</span><b>{integer(planSales)} шт.</b></div><div><span>Факт продаж</span><b>{integer(actual.sales)} шт.</b></div><div><span>Отклонение</span><b className={salesDelta === null ? '' : salesDelta >= 0 ? 'text-positive' : 'text-negative'}>{salesDelta === null ? '—' : `${salesDelta > 0 ? '+' : ''}${salesDelta.toFixed(0)}%`}</b></div></div></section><aside className="decision-panel"><div className="decision-label"><span><Sparkles size={16} /> СЛЕДУЮЩЕЕ ДЕЙСТВИЕ</span><span className="rule-tag">По правилам</span></div><h2>{Number(actual.sales) === 0 ? 'Сначала внесите факт' : actualCac !== null && actualCac > metrics.targetCac ? 'Изменить подход' : salesDelta >= 0 ? 'Продолжить тест' : 'Проверить просадку'}</h2><p>{advice}</p><div className="decision-stats"><div><span>Фактический CAC</span><b>{money(actualCac)}</b></div><div><span>Целевой CAC</span><b>{money(metrics.targetCac)}</b></div><div><span>Маржа / единицу</span><b>{money(metrics.unitMargin)}</b></div></div><small className="decision-disclaimer">Подсказка формируется автоматически по плану, фактическим продажам и затратам. Это не решение за вас.</small></aside></div><div className="source-note"><CircleHelp size={15} /><span>Рекомендация по CAC сравнивает рекламные затраты с количеством продаж. Учитывайте возвраты и повторные заказы отдельно, если они важны для вашей экономики.</span></div></>
}

function ExperimentsPage({ data, update }) {
  const items = data.experiments || []
  const add = () => update('experiments', [{ id: crypto.randomUUID(), hypothesis: '', metric: '', result: '', status: 'Запланирован', date: '' }, ...items])
  const edit = (index, key, value) => update('experiments', items.map((item, i) => i === index ? { ...item, [key]: value } : item))
  return <><PageHead eyebrow="Проверяйте, прежде чем масштабировать" title="Журнал экспериментов" description="Записывайте гипотезу, критерий успеха и результат. Так команда накапливает знания, а не повторяет одни тесты."><button className="button button-dark" onClick={add}><Plus size={16} />Новая гипотеза</button></PageHead><div className="research-note experiment-note"><BookOpenCheck size={18} /><div><b>Один тест — один главный вопрос</b><span>Два вывода основаны на 8 интервью. Следующий тест карточки запланирован; его результат пока не известен.</span></div></div><DecisionChart title="Состояние проверок" subtitle="Исследовательские выводы и назначенный тест" rows={[{ label: "Подтверждено интервью", value: items.filter(item => item.status === "Подтверждён").length }, { label: "Запланировано", value: items.filter(item => item.status === "Запланирован").length, tone: "chart-amber" }, { label: "Нужны данные", value: items.filter(item => item.status === "Нужны данные").length, tone: "chart-soft" }]} formatValue={integer} /><div className="experiment-list">{items.map((item, index) => <article className="panel experiment-card" key={item.id}><div className="experiment-top"><span>Тест {String(items.length - index).padStart(2, '0')}</span><select value={item.status} onChange={event => edit(index, 'status', event.target.value)}><option>Запланирован</option><option>Идёт</option><option>Подтверждён</option><option>Не подтвердился</option><option>Нужны данные</option></select></div><div className="experiment-fields"><InputField type="text" label="Гипотеза" placeholder="Если мы…, то…" value={item.hypothesis} onChange={value => edit(index, 'hypothesis', value)} /><InputField type="text" label="Метрика успеха" placeholder="Например, CAC ниже …" value={item.metric} onChange={value => edit(index, 'metric', value)} /><InputField type="text" label="Что узнали" placeholder="Фактический результат и вывод" value={item.result} onChange={value => edit(index, 'result', value)} /><InputField type="date" label="Дата проверки" value={item.date} onChange={value => edit(index, 'date', value)} /></div></article>)}</div>{items.length === 0 && <div className="panel empty-state empty-panel"><BookOpenCheck size={22} /><b>Начните с одной проверяемой гипотезы</b><span>Например: изменение предложения повысит конверсию заявок в оплату.</span><button className="button button-outline" onClick={add}><Plus size={15} />Добавить эксперимент</button></div>}</>
}

function StockPage({ data, update }) {
  const lots = data.lots || []
  const summary = calculateInventory(lots)
  const add = () => update('lots', [{ id: crypto.randomUUID(), name: 'Новая партия', quantity: 0, sold: 0, purchaseCost: 0, deliveryCost: 0, packagingCost: 0, leadDays: 0, dailySales: 0, status: 'Заказана' }, ...lots])
  const edit = (index, key, value) => update('lots', lots.map((lot, i) => i === index ? { ...lot, [key]: value } : lot))
  return <><PageHead eyebrow="Для модели перепродажи" title="Партии и остатки" description="План первой партии: 100 изделий и 223 500 ₸ полной себестоимости. Распределение по видам и сроки — рабочий сценарий; статус заказа можно менять."><button className="button button-dark" onClick={add}><Plus size={16} />Добавить партию</button></PageHead><DecisionChart title="Состав плановой партии" subtitle="100 изделий по модели первого закупа; по видам распределены для планирования" rows={lots.map(lot => ({ label: lot.name, value: Number(lot.quantity) || 0 }))} formatValue={integer} suffix=" шт." /><div className="metrics-grid stock-metrics"><Metric label="Объём по партиям" value={`${integer(summary.remainingUnits)} шт.`} foot={`${integer(summary.inTransitUnits)} шт. отмечено «в пути»`} icon={BriefcaseBusiness} /><Metric label="Стоимость плановых партий" value={money(summary.remainingInvestment)} foot="Закупка, доставка, упаковка и бой" tone="metric-amber" icon={BarChart3} /><Metric label="Полная себестоимость / шт." value={money(summary.landedCostPerUnit)} foot="Закупка + доставка + упаковка + бой" icon={Target} /><Metric label="Точка повторного заказа" value={`${integer(summary.reorderPoint)} шт.`} foot={`При среднем сроке ${integer(summary.leadDays)} дней`} tone={summary.needsReorder ? 'metric-rose' : 'metric-green'} icon={Activity} /></div>{summary.needsReorder && <div className="reorder-alert"><Activity size={18} /><span><b>Пора проверить повторный заказ.</b> Остаток достиг расчётной точки с учётом текущего темпа продаж и срока поставки.</span></div>}<div className="research-note stock-note"><CircleHelp size={18} /><div><b>План партии</b><span>100 изделий и общая стоимость взяты из финансовой модели. Деление на три вида, темп продаж и срок поставки заданы как сценарий для расчёта точки заказа.</span></div></div>{lots.length === 0 ? <div className="panel empty-state empty-panel"><BriefcaseBusiness size={22} /><b>Добавьте первую товарную партию</b><span>Фактических остатков пока нет — мы не подставляли выдуманное количество.</span><button className="button button-outline" onClick={add}><Plus size={15} />Добавить партию</button></div> : <div className="lot-list">{lots.map((lot, index) => { const remaining = Math.max(0, Number(lot.quantity) - Number(lot.sold)); const unitLanded = Number(lot.purchaseCost) + Number(lot.deliveryCost) + Number(lot.packagingCost) + Number(lot.damageCost || 0); return <article className="panel lot-card" key={lot.id}><div className="lot-head"><div className="lot-index">ПАРТИЯ {String(lots.length - index).padStart(2, '0')}</div><input className="lot-name" aria-label="Название партии" value={lot.name} onChange={event => edit(index, 'name', event.target.value)} /><select aria-label="Статус партии" value={lot.status} onChange={event => edit(index, 'status', event.target.value)}><option>Запланирована</option><option>Заказана</option><option>В пути</option><option>На складе</option><option>Закрыта</option></select><button className="icon-button remove-button" aria-label="Удалить партию" onClick={() => update('lots', lots.filter((_, i) => index !== i))}><Trash2 size={15} /></button></div><div className="lot-fields"><InputField label="Заказано, шт." value={lot.quantity} onChange={value => edit(index, 'quantity', value)} /><InputField label="Продано, шт." value={lot.sold} onChange={value => edit(index, 'sold', value)} /><InputField label="Закупка / шт." suffix="₸" value={lot.purchaseCost} onChange={value => edit(index, 'purchaseCost', value)} /><InputField label="Доставка / шт." suffix="₸" value={lot.deliveryCost} onChange={value => edit(index, 'deliveryCost', value)} /><InputField label="Упаковка / шт." suffix="₸" value={lot.packagingCost} onChange={value => edit(index, 'packagingCost', value)} /><InputField label="Бой / шт." suffix="₸" value={lot.damageCost || 0} onChange={value => edit(index, 'damageCost', value)} /><InputField label="Срок поставки, дней" value={lot.leadDays} onChange={value => edit(index, 'leadDays', value)} /><InputField label="Темп продаж, шт./день" step={0.1} value={lot.dailySales} onChange={value => edit(index, 'dailySales', value)} /><div className="lot-result"><span>{lot.planned && lot.status === 'Запланирована' ? 'Плановый объём · полная стоимость' : 'Остаток · полная стоимость'}</span><b>{integer(remaining)} шт. <i>·</i> {money(unitLanded)} / шт.</b><small>{money(remaining * unitLanded)} {lot.planned && lot.status === 'Запланирована' ? 'в плане закупки' : 'в партии'}</small></div></div></article> })}</div>}</>
}

function GtmSummaryPage({ data }) {
  const control = runControlTest()
  const canvas = calculateCanvas({ price: data.price, unitCost: data.unitCost, taxRate: data.taxRate, commissionRate: data.commissionRate, paymentType: data.paymentType, churnRate: data.churnRate, purchasesPerYear: data.purchasesPerYear, years: data.purchaseYears, monthlyBudget: data.monthlyMarketing, targetCustomers: data.targetCustomers })
  const rows = evaluateChannels(data.channels, { ...canvas, targetCustomers: data.targetCustomers })
  const best = rows.find(row => row.isBest)
  const spend = rows.reduce((sum, row) => sum + row.expenses, 0)
  const customers = rows.reduce((sum, row) => sum + (row.customers || 0), 0)
  const formatGroups = analyzeCompetitorFormats(data.competitors || []).formats
  const decisions = data.channels.map(channel => ({ name: channel.name, ...(channel.teamDecision || {}) })).filter(item => item.format || item.offer || item.cta || item.metric)
  return <><PageHead eyebrow="Вкладка 6 · GTM" title="Итог и решение команды" description="Сводка стратегии, канала для первого теста и контрольной проверки из ТЗ."><button className="button button-dark" onClick={() => window.print()}><FileText size={16} />Печать / PDF</button></PageHead><section className="panel conclusion-panel"><span className="eyebrow">ЛУЧШИЙ КАНАЛ ПО ПРОГНОЗУ</span><h2>{best ? best.name : 'Пока не определён'}</h2><p>{best ? 'Прогноз: ' + best.customers.toFixed(2) + ' клиентов/мес.; порог: ' + (data.targetCustomers * 0.25).toFixed(1) + '. ' + (best.signal === 'free' ? 'Бесплатный канал.' : 'LTV/CAC: ' + best.ltvToCac.toFixed(1) + '.') : 'Добавьте ожидаемые контакты и конверсию для выбора.'}</p></section><DecisionChart title="Клиенты по каналам" subtitle="Прогноз в месяц по рабочему сценарию" rows={rows.map(row => ({ label: row.name, value: row.customers || 0, tone: row.isBest ? "" : "chart-soft" }))} formatValue={value => value.toFixed(1)} suffix=" / мес." /><div className="metrics-grid"><Metric label="Расходы / бюджет" value={money(spend)} foot={'Из ' + money(data.monthlyMarketing)} icon={BarChart3} /><Metric label="Клиенты / цель" value={customers.toFixed(2)} foot={'Из ' + integer(data.targetCustomers) + ' в месяц'} icon={Users} /><Metric label="LTV / допустимый CAC" value={money(canvas.ltv)} foot={'Допустимый CAC: ' + money(canvas.allowableCac)} icon={Target} /><Metric label="CAC при целевых продажах" value={money(canvas.plannedCac)} foot={'Бюджет ÷ цель ' + integer(data.targetCustomers)} icon={ShieldCheck} /></div><div className="panel content-panel"><h2>Итоги по каналам</h2><div className="table-scroll"><table className="data-table"><thead><tr><th>Канал</th><th>Контакты</th><th>Клиенты / мес.</th><th>CAC</th><th>Сигнал</th></tr></thead><tbody>{rows.map((row,index)=><tr key={index}><td>{row.name}</td><td>{row.contacts === null ? '—' : row.contacts.toFixed(1)}</td><td>{row.customers === null ? '—' : row.customers.toFixed(2)}</td><td>{money(row.cac)}</td><td>{row.isBest ? 'Лучший' : row.signal === 'green' ? 'Окупается' : row.signal === 'yellow' ? 'Спорно' : row.signal === 'red' ? 'Убыточно' : row.signal === 'free' ? 'Без бюджета' : 'Нет данных'}</td></tr>)}</tbody></table></div><p className="panel-note">Расходы: {money(spend)} / бюджет {money(data.monthlyMarketing)}. Прогноз клиентов: {customers.toFixed(2)} / цель {integer(data.targetCustomers)}.</p></div><div className="overview-grid"><TeamDecisions decisions={decisions} formats={formatGroups.filter(item => item.group === "Взять и усилить").map(item => item.format)} /><section className="panel content-panel"><h2>Первые 30 дней · ориентиры</h2><ul className="checklist"><li>Проверить CAC каналов и сравнить с допустимым CAC {money(canvas.allowableCac)}.</li><li>Записать факт по контактам, конверсии и клиентам.</li><li>Проверить маржу с учётом налога, комиссий, доставки и возвратов.</li><li>Уточнить повторные покупки и срок жизни через интервью.</li></ul></section></div><section className="panel content-panel control-panel"><div className="panel-heading"><div><h2>Контрольная проверка требований ТЗ</h2><p>Используется отдельный тестовый набор из задания, данные проекта не меняются</p></div><span className={control.passed?'badge':'badge red'}>{control.values.filter(row=>row.passed).length} / {control.values.length} пройдено</span></div><div className="table-scroll"><table className="data-table"><thead><tr><th>Проверка</th><th>Ожидается</th><th>Статус</th></tr></thead><tbody>{control.values.map((row,index)=><tr key={index}><td>{row.label}</td><td>{row.expected}</td><td>{row.passed?'Совпадает':'Проверить'}</td></tr>)}</tbody></table></div></section><div className="source-note">ИИ может рекомендовать, но итоговое решение всегда за человеком.</div><PrintReport data={data} canvas={canvas} rows={rows} best={best} control={control} /></>
}

function PrintReport({ data, canvas, rows, best, control }) {
  const formatRows = analyzeCompetitorFormats(data.competitors || []).formats
  const source = key => data.numericSources?.[key]?.source || 'Источник не указан'
  const status = key => data.numericSources?.[key]?.status || 'Ориентир'
  return <div className="print-report"><article className="report-page"><div className="report-kicker">FIELDNOTE · GTM-СТРАТЕГИЯ · 1/4</div><h1>{data.projectName}</h1><p className="report-lead">Инструмент планирования выхода на первых клиентов. Проект: {data.product}. Тип проекта: {data.projectType}.</p><h2>Канвас и исходные значения</h2><p><b>Аудитория:</b> {data.audience}. <b>Главная боль:</b> {data.customerProblem}. <b>Ценностное предложение:</b> {data.valueProposition}. <b>Отличие:</b> {data.differentiation}. <b>Где аудитория:</b> {data.audienceHangouts}. <b>Цель на 90 дней:</b> {data.goal90}.</p><table><thead><tr><th>Показатель</th><th>Значение</th><th>Источник</th><th>Статус</th></tr></thead><tbody>{[['Цена','price',money(data.price)],['Себестоимость','unitCost',money(data.unitCost)],['Налог','taxRate',data.taxRate+'%'],['Комиссии','commissionRate',data.commissionRate+'%'],['Маркетинг / мес.','monthlyMarketing',money(data.monthlyMarketing)],['Новые клиенты / мес.','targetCustomers',integer(data.targetCustomers)],['Покупок в год','purchasesPerYear',integer(data.purchasesPerYear)],['Срок покупок, лет','purchaseYears',integer(data.purchaseYears)]].map(([label,key,value])=><tr key={key}><td>{label}</td><td>{value}</td><td>{source(key)}</td><td>{status(key)}</td></tr>)}</tbody></table><h2>Экономика клиента</h2><p>Маржинальная прибыль: {money(canvas.marginProfit)}. Срок жизни / число покупок: {canvas.lifetime === null ? '—' : canvas.lifetime}. LTV: {money(canvas.ltv)}. Допустимый CAC (LTV ÷ 3): {money(canvas.allowableCac)}. Плановый CAC (бюджет ÷ цель): {money(canvas.plannedCac)}. Вывод: {canvas.viable ? 'план реалистичен' : canvas.viable === false ? 'план не реалистичен' : 'недостаточно данных'}.</p><p className="report-small">Частота повторных покупок для перепродажи не подтверждена. В модели сейчас стоит 1 покупка за 1 год — ориентир для проверки.</p></article><article className="report-page"><div className="report-kicker">FIELDNOTE · КОНКУРЕНТЫ И КАНАЛЫ · 2/4</div><h2>Конкурентная разведка</h2><p>В таблице есть снимки Instagram-профилей от 30.11.2026 и цены конкурентов из Практического задания №2. Числа по выручке и долям рынка не приводятся, потому что открытых подтверждений нет. Для Instagram внесены видимые реакции; скрытые сохранения и часть репостов оценены расчётно по методике, указанной в ограничениях. ER рассчитывается по четырём компонентам. Instagram, TikTok, Telegram/TGStat, Meta Ad Library (Казахстан), 2GIS, Google Maps, Kaspi, сайты и «тайный покупатель». Исключать закреплённые и рекламные посты.</p><p><b>Что не удалось узнать:</b> {data.competitorUnknowns || 'не указано'}.</p><p>ER поста = (лайки + комментарии + сохранения + репосты) ÷ подписчики × 100%. ER формата = среднее ER пяти последних постов одного формата. Неизвестные сохранения и репосты не считаются нулём.</p><table><thead><tr><th>Конкурент</th><th>Ссылка</th><th>Канал</th><th>Формат</th><th>Подписчики</th><th>5 постов: доступные реакции</th><th>Оффер</th><th>Дата</th><th>Статус</th></tr></thead><tbody>{(data.competitors||[]).filter(row=>row.competitor||row.name).map((row,index)=><tr key={index}><td>{row.competitor||row.name}</td><td>{row.link||'—'}</td><td>{row.channel||'—'}</td><td>{row.format||'—'}</td><td>{row.followers||'—'}</td><td>{Array.isArray(row.posts)&&row.posts.length ? row.posts.map(post=>[post.date || 'дата не указана', `лайки ${post.likes ?? '—'}`, `комментарии ${post.comments ?? '—'}`, `сохранения ${post.saves ?? 'не видны'}`, `репосты ${post.reposts ?? 'не видны'}`, post.link || ''].filter(Boolean).join(' · ')).filter(Boolean).join('; ') || '—' : Array.isArray(row.reactions)?row.reactions.join(', '):'—'}</td><td>{row.offer||'—'}</td><td>{row.date||'—'}</td><td>{row.verified?'Проверено':'Ориентир'}</td></tr>)}</tbody></table><table><thead><tr><th>Формат</th><th>Средний ER</th><th>Используют</th><th>Группа</th></tr></thead><tbody>{formatRows.length ? formatRows.map(item=><tr key={item.format}><td>{item.format}</td><td>{item.averageEr.toFixed(2)}%</td><td>{item.competitorCount} / {analyzeCompetitorFormats(data.competitors || []).competitorCount}</td><td>{item.group}</td></tr>) : <tr><td colSpan="4">Пока нет данных</td></tr>}</tbody></table><h2>Каналы привлечения</h2><table><thead><tr><th>Канал</th><th>Контакты</th><th>Клиенты</th><th>CAC</th><th>Сигнал</th></tr></thead><tbody>{rows.map((row,index)=><tr key={index}><td>{row.name}</td><td>{row.contacts === null ? '—' : row.contacts.toFixed(1)}</td><td>{row.customers === null ? '—' : row.customers.toFixed(2)}</td><td>{money(row.cac)}</td><td>{row.isBest ? 'Лучший канал' : row.signal}</td></tr>)}</tbody></table><p>Расходы {money(rows.reduce((sum,row)=>sum+row.expenses,0))} / бюджет {money(data.monthlyMarketing)}; прогноз клиентов {rows.reduce((sum,row)=>sum+(row.customers||0),0).toFixed(2)} / цель {integer(data.targetCustomers)}. Лучший по прогнозу: {best?.name || 'пока не определён'}.</p><p>Правило выбора: не менее 25% цели клиентов; среди прошедших порог выигрывает бесплатный или канал с наибольшим LTV ÷ CAC.</p></article><article className="report-page"><div className="report-kicker">FIELDNOTE · РЕКОМЕНДАЦИИ И ПЛАН · 3/4</div><h2>Рекомендации и решение команды</h2>{data.channels.map((channel,index)=><section key={index}><h3>{channel.name} · {channel.teamDecision?.status || 'решение не принято'}</h3><p>Формат: {channel.teamDecision?.format || '—'}. Оффер: {channel.teamDecision?.offer || '—'}. CTA: {channel.teamDecision?.cta || '—'}. Метрика: {channel.teamDecision?.metric || '—'}.</p><p>{channel.aiRec?.answer || 'Рекомендация не получена. Канал можно проанализировать через серверный ИИ или скопировать запрос из соответствующей вкладки.'}</p></section>)}<h2>Контент-план на 90 дней</h2><p>Недели 1–4 — тест каждого канала с небольшим бюджетом и фиксацией факта. Недели 5–8 — усиление каналов с фактом не хуже прогноза. Недели 9–12 — масштабирование подтверждённых каналов и удержание.</p><table><thead><tr><th>Период</th><th>Канал</th><th>Формат / тема</th><th>Оффер / CTA</th><th>Метрика</th><th>Бюджет</th><th>Факт</th></tr></thead><tbody>{(data.contentPlan||[]).slice(0,18).map((item,index)=><tr key={index}><td>{item.week || '—'}</td><td>{item.channel || '—'}</td><td>{item.format || ''} · {item.topic || '—'}</td><td>{item.offer || ''} · {item.cta || '—'}</td><td>{item.metric || '—'}</td><td>{money(item.budget)}</td><td>{item.fact || '—'}</td></tr>)}</tbody></table></article><article className="report-page"><div className="report-kicker">FIELDNOTE · КОНТРОЛЬ И РЕШЕНИЯ · 4/4</div><h2>Контрольная проверка требований ТЗ</h2><p>{control.values.filter(item=>item.passed).length} из {control.values.length} контрольных проверок по тестовым цифрам задания пройдены. Этот набор отделён от данных проекта.</p><table><thead><tr><th>Проверка</th><th>Ожидается</th><th>Статус</th></tr></thead><tbody>{control.values.map((item,index)=><tr key={index}><td>{item.label}</td><td>{item.expected}</td><td>{item.passed?'Совпадает':'Проверить'}</td></tr>)}</tbody></table><h2>Что проверить в первые 30 дней</h2><ul><li>Фактический CAC каждого канала против допустимого CAC {money(canvas.allowableCac)}.</li><li>Цель новых клиентов: {integer(data.targetCustomers)} в месяц; внести факт по контактам, конверсии и покупкам.</li><li>Проверить маржу после налога, комиссий площадок, доставки, упаковки и возвратов.</li><li>Подтвердить повторные покупки и срок жизни клиента интервью/данными заказов.</li><li>Собрать данные по 3–5 конкурентам и пяти последним постам каждого формата.</li></ul><h2>Промпт для рекомендаций</h2><p className="report-prompt">«Помоги команде проверить GTM проекта {data.product}. Используй вводные канваса, подтверждённые наблюдения о конкурентах и данные конкретного канала. Предложи формат, нетипичный оффер, CTA и числовую метрику с обоснованием. Не выдумывай факты, отделяй ориентиры от проверенных данных. Итоговое решение принимает команда».</p><p>ИИ может рекомендовать, но итоговое решение всегда за человеком.</p></article></div>
}

function AiPage({ data, metrics, toast, updateNested }) {
  const competitorAnalysis = analyzeCompetitorFormats(data.competitors || [])
  const suggestedFormats = competitorAnalysis.formats.filter(item => item.group === 'Взять и усилить').map(item => item.format)
  const competitorEvidence = { overallAverage: competitorAnalysis.overallAverage, formats: competitorAnalysis.formats.map(item => ({ format: item.format, averageEr: item.averageEr, competitorCount: item.competitorCount, competitorShare: item.share, group: item.group })) }
  return <><PageHead eyebrow="Вкладка 4 · GTM" title="Рекомендации по каналам" description="Для каждого канала ИИ предлагает формат, оффер, призыв и числовую метрику. Команда может принять рекомендацию или изменить её." /><div className="recommendation-list">{data.channels.map((channel, index) => <ChannelRecommendationCard key={index} channel={channel} index={index} data={data} updateNested={updateNested} toast={toast} suggestedFormats={suggestedFormats} competitorEvidence={competitorEvidence} />)}</div><div className="source-note"><ShieldCheck size={15} /><span>ИИ может рекомендовать, но итоговое решение всегда за человеком. ИИ-ответы основаны на данных проекта и не считаются подтверждённым фактом.</span></div></>
}

function ChannelRecommendationCard({ channel, index, data, updateNested, toast, suggestedFormats, competitorEvidence }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const recommendation = channel.aiRec || { answer: '', format: '', offer: '', cta: '', metric: '', status: 'Не принято' }
  const decision = channel.teamDecision || { format: '', offer: '', cta: '', metric: '', status: 'Не принято' }
  const saveDecision = (key, value) => updateNested('channels', index, 'teamDecision', { ...decision, [key]: value })
  const prompt = 'Для канала ' + channel.name + ' предложи формат; нетипичный оффер; CTA; метрику с числом; обоснуй цифрами канала и ER матрицы. Если сведений конкурентов нет, обозначь это и предложи тест без выдумывания фактов.'
  const callAi = async () => {
    setLoading(true); setError('')
    try {
      const result = await fetch('/api/ai/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ task: prompt, context: { product: data.product, type: data.projectType, audience: data.audience, pain: data.customerProblem, value: data.valueProposition, price: data.price, unitMargin: calculateBusiness(data).unitMargin, channel: { name: channel.name, model: channel.model, budget: channel.budget, costPerContact: channel.costPerContact, contacts: channel.expectedContacts, conversion: channel.conversion }, competitorFormats: competitorEvidence } }) })
      if (!(result.headers.get('content-type') || '').includes('application/json')) throw new Error('Статический сайт Pages не запускает серверный ИИ. Подключите отдельно размещённый API.')
      const payload = await result.json()
      if (!result.ok) throw new Error(payload.error || 'Запрос не выполнен')
      updateNested('channels', index, 'aiRec', { ...recommendation, answer: payload.answer, prompt, generatedAt: new Date().toISOString() })
    } catch (err) { setError(err.message || 'Не удалось получить рекомендацию') }
    finally { setLoading(false) }
  }
  const copyPrompt = async () => { try { await navigator.clipboard.writeText(prompt); toast('Запрос скопирован') } catch { setError('Не удалось скопировать запрос') } }
  const teamField = (key, label) => <InputField type="text" label={label} value={decision[key] || ''} onChange={value => saveDecision(key, value)} />
  return <article className="panel recommendation-card"><div className="rec-head"><div><span className="eyebrow">КАНАЛ {String(index + 1).padStart(2, '0')}</span><h2>{channel.name}</h2></div><div className="rec-actions"><button className="button button-outline" onClick={copyPrompt}>Скопировать запрос</button><button className="button button-dark" disabled={loading} onClick={callAi}>{loading ? 'Запрашиваю…' : 'Получить рекомендацию'}</button></div></div>{suggestedFormats.length > 0 && <div className="rec-suggestion"><Sparkles size={15} /><span>Без ИИ можно проверить форматы «Взять и усилить»: <b>{suggestedFormats.join(', ')}</b>.</span></div>}<label className="field ai-response-field"><span>{recommendation.status === 'Черновик по материалам проекта' ? 'Предварительный план по материалам проекта · ещё не ответ API ИИ' : 'Ответ ИИ · можно вставить ответ из скопированного запроса'}</span><textarea value={recommendation.answer || ''} placeholder="Формат, оффер, CTA, метрика и обоснование" onChange={event => updateNested('channels', index, 'aiRec', { ...recommendation, answer: event.target.value, prompt })} /></label>{error && <div className="ai-error" role="alert">{error}</div>}<div className="team-decision"><div className="team-decision-head"><b>Предлагаемый черновик · решение команды</b><select aria-label="Решение по рекомендации" value={decision.status || 'Не принято'} onChange={event => saveDecision('status', event.target.value)}><option>Не принято</option><option>Приняли</option><option>Изменили</option></select></div><div className="form-grid">{teamField('format','Формат')}{teamField('offer','Нетипичный оффер')}{teamField('cta','Призыв к действию')}{teamField('metric','Метрика с целевым числом')}</div></div></article>
}

export default App
