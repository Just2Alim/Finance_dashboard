export function calculateCanvas(input = {}) {
  const price = Number(input.price) || 0
  const cost = Number(input.unitCost) || 0
  const rate = ((Number(input.taxRate) || 0) + (Number(input.commissionRate) || 0)) / 100
  const marginProfit = price - cost - price * rate
  const lifetime = input.paymentType === 'recurring'
    ? (Number(input.churnRate) > 0 ? 1 / (Number(input.churnRate) / 100) : null)
    : Math.max(0, Number(input.purchasesPerYear) || 0) * Math.max(0, Number(input.years) || 0)
  const ltv = lifetime === null ? null : lifetime === 0 || marginProfit === 0 ? 0 : marginProfit * lifetime
  const allowableCac = ltv === null ? null : ltv / 3
  const monthlyBudget = Math.max(0, Number(input.monthlyBudget) || 0)
  const targetCustomers = Math.max(0, Number(input.targetCustomers) || 0)
  const plannedCac = targetCustomers > 0 ? monthlyBudget / targetCustomers : null
  return { marginProfit, lifetime, ltv, allowableCac, plannedCac, viable: plannedCac !== null && allowableCac !== null ? plannedCac <= allowableCac : null }
}

export function evaluateChannels(channels = [], canvas = {}) {
  const baseLtv = Number(canvas.ltv) || 0
  const target = Math.max(0, Number(canvas.targetCustomers) || 0)
  const results = channels.map((channel, index) => {
    const paid = channel.model === 'paid'
    const budget = Math.max(0, Number(channel.budget) || 0)
    const costPerContact = Math.max(0, Number(channel.costPerContact) || 0)
    const expenses = paid ? budget : Math.max(0, Number(channel.contentCost) || 0)
    const contacts = paid ? (costPerContact > 0 ? budget / costPerContact : null) : Math.max(0, Number(channel.expectedContacts) || 0)
    const customers = contacts === null ? null : contacts * Math.max(0, Number(channel.conversion) || 0) / 100
    const cac = customers > 0 ? expenses / customers : expenses === 0 && customers > 0 ? 0 : null
    const ltvToCac = cac === 0 ? Infinity : cac > 0 ? baseLtv / cac : null
    const signal = expenses === 0 && customers > 0 ? 'free' : ltvToCac === null ? 'unknown' : ltvToCac >= 3 ? 'green' : ltvToCac >= 1 ? 'yellow' : 'red'
    return { ...channel, index, expenses, contacts, customers, cac, ltvToCac, signal, isBest: false, qualifies: customers !== null && customers >= target * 0.25 }
  })
  const eligible = results.filter(item => item.qualifies)
  const winner = eligible.find(item => item.signal === 'free') || eligible.filter(item => item.ltvToCac !== null).sort((a, b) => (b.ltvToCac || 0) - (a.ltvToCac || 0))[0]
  return results.map(item => ({ ...item, isBest: winner?.index === item.index }))
}

const interactionFields = ['likes', 'comments', 'saves', 'reposts']

export function calculatePostEr(post = {}, followers = 0) {
  const audience = Math.max(0, Number(followers) || 0)
  const interactions = interactionFields.map(field => post[field])
  if (!audience || interactions.some(value => value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) || Number(value) < 0)) return null
  return interactions.reduce((sum, value) => sum + Number(value), 0) / audience * 100
}

export function calculateFormatEr(row) {
  if (Array.isArray(row.posts)) {
    if (row.posts.length !== 5) return null
    const postErs = row.posts.map(post => calculatePostEr(post, row.followers))
    return postErs.every(value => value !== null) ? postErs.reduce((sum, value) => sum + value, 0) / 5 : null
  }
  const followers = Math.max(0, Number(row.followers) || 0)
  const reactions = Array.isArray(row.reactions) ? row.reactions : String(row.reactions || '').split(/[\s,;]+/).filter(Boolean).map(Number)
  const values = reactions.filter(value => Number.isFinite(Number(value)) && Number(value) >= 0).map(Number)
  return followers > 0 && values.length === 5 ? values.reduce((sum, value) => sum + value, 0) / values.length / followers * 100 : null
}

export function analyzeCompetitorFormats(rows = []) {
  const normalizeFormat = value => {
    const format = String(value || '').trim()
    if (/^reels\b/i.test(format)) return 'Reels'
    if (/^карусел/i.test(format)) return 'Карусель'
    if (/^stories\b|^сторис\b/i.test(format)) return 'Stories'
    return format
  }
  const usable = rows.map((row,index) => ({ ...row, index, baseFormat: normalizeFormat(row.format), er: calculateFormatEr(row) })).filter(row => row.er !== null && row.baseFormat && row.competitor?.trim())
  const overallAverage = usable.length ? usable.reduce((sum, row) => sum + row.er, 0) / usable.length : null
  const competitors = new Set(rows.map(row => row.competitor?.trim()).filter(Boolean))
  const names = [...new Set(usable.map(row => row.baseFormat))]
  const formats = names.map(format => {
    const formatRows = usable.filter(row => row.baseFormat === format)
    const perCompetitor = new Map()
    formatRows.forEach(row => {
      const key = row.competitor?.trim() || `row-${row.index}`
      perCompetitor.set(key, [...(perCompetitor.get(key) || []), row.er])
    })
    const competitorErs = [...perCompetitor.values()].map(values => values.reduce((sum, value) => sum + value, 0) / values.length)
    const averageEr = competitorErs.reduce((sum, value) => sum + value, 0) / competitorErs.length
    const competitorCount = perCompetitor.size
    const share = competitors.size ? competitorCount / competitors.size : 0
    const group = averageEr > overallAverage
      ? share < 0.5 ? 'Взять и усилить' : 'Делать, но иначе'
      : share < 0.5 ? 'Тестировать осторожно' : 'Не копировать'
    return { format, averageEr, competitorCount, share, group }
  })
  return { overallAverage, rowCount: usable.length, competitorCount: competitors.size, formats }
}

export function runControlTest() {
  const canvasData = { price: 30000, unitCost: 2000, taxRate: 4, commissionRate: 0, paymentType: 'recurring', churnRate: 12.5, purchasesPerYear: 1, years: 1, monthlyBudget: 100000, targetCustomers: 8 }
  const canvas = calculateCanvas(canvasData)
  const channels = evaluateChannels([
    { name: 'Соцсети', model: 'paid', budget: 40000, costPerContact: 2500, conversion: 18 },
    { name: 'Сообщество', model: 'free', expectedContacts: 40, contentCost: 0, conversion: 5 },
  ], { ...canvas, targetCustomers: 8 })
  const rows = [
    ['A', 'Reels', 7], ['A', 'Пост со скидкой', .8], ['A', 'Карусель', 3],
    ['Б', 'Пост со скидкой', 1], ['Б', 'Карусель', 4],
    ['В', 'Пост со скидкой', .6], ['В', 'Карусель', 3.5], ['В', 'Сторис-опрос', 1],
    ['Г', 'Пост со скидкой', .8],
  ].map(([competitor, format, er]) => ({ competitor, format, followers: 1000, reactions: Array(5).fill(er * 10) }))
  const competitors = analyzeCompetitorFormats(rows)
  const values = [
    { label: 'Маржа / срок жизни / LTV', expected: '26 800 ₸ / 8 мес. / 214 400 ₸', passed: canvas.marginProfit === 26800 && canvas.lifetime === 8 && canvas.ltv === 214400 },
    { label: 'Допустимый / плановый CAC', expected: '71 467 ₸ / 12 500 ₸ · реалистичен', passed: Math.round(canvas.allowableCac) === 71467 && canvas.plannedCac === 12500 && canvas.viable },
    { label: 'Соцсети: контакты → клиенты → CAC', expected: '16 → 2,88 → 13 889 ₸', passed: channels[0].contacts === 16 && channels[0].customers === 2.88 && Math.round(channels[0].cac) === 13889 },
    { label: 'Соцсети: LTV ÷ CAC', expected: '15,4 · зелёный', passed: channels[0].signal === 'green' && channels[0].ltvToCac.toFixed(1) === '15.4' },
    { label: 'Сообщество: клиенты / CAC', expected: '2 клиента · 0 ₸ · Бесплатный', passed: channels[1].customers === 2 && channels[1].cac === 0 && channels[1].signal === 'free' },
    { label: 'Лучший канал', expected: 'Сообщество', passed: channels[1].isBest },
    { label: 'Общее среднее ER', expected: '21,7 ÷ 9 = 2,4%', passed: competitors.rowCount === 9 && Number(competitors.overallAverage.toFixed(1)) === 2.4 },
    { label: 'Матрица форматов', expected: 'Reels: усилить; карусель: иначе; stories: тест; скидки: не копировать', passed: competitors.formats.find(row => row.format === 'Reels')?.group === 'Взять и усилить' && competitors.formats.find(row => row.format === 'Карусель')?.group === 'Делать, но иначе' && competitors.formats.find(row => row.format === 'Сторис-опрос')?.group === 'Тестировать осторожно' && competitors.formats.find(row => row.format === 'Пост со скидкой')?.group === 'Не копировать' },
  ]
  return { passed: values.every(value => value.passed), values }
}
