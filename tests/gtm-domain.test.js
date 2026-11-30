import { describe, expect, it } from 'vitest'
import { calculateCanvas, evaluateChannels, analyzeCompetitorFormats, runControlTest } from '../src/gtmDomain.js'

describe('GTM specification calculations', () => {
  it('calculates the assignment sample canvas and feasibility decision', () => {
    const result = calculateCanvas({ price: 30000, unitCost: 2000, taxRate: 4, commissionRate: 0, paymentType: 'recurring', churnRate: 12.5, purchasesPerYear: 1, years: 1, monthlyBudget: 100000, targetCustomers: 8 })
    expect(result).toMatchObject({ marginProfit: 26800, lifetime: 8, ltv: 214400, plannedCac: 12500, viable: true })
    expect(result.allowableCac).toBeCloseTo(71466.67, 2)
  })

  it('checks channel funnel, LTV/CAC signal, threshold and free-channel winner', () => {
    const canvas = { ...calculateCanvas({ price: 30000, unitCost: 2000, taxRate: 4, commissionRate: 0, paymentType: 'recurring', churnRate: 12.5, purchasesPerYear: 1, years: 1, monthlyBudget: 100000, targetCustomers: 8 }), targetCustomers: 8 }
    const rows = evaluateChannels([
      { name: 'Соцсети', model: 'paid', budget: 40000, costPerContact: 2500, conversion: 18 },
      { name: 'Сообщество', model: 'free', expectedContacts: 40, contentCost: 0, conversion: 5 },
      { name: 'Малый канал', model: 'free', expectedContacts: 4, contentCost: 0, conversion: 5 },
    ], canvas)
    expect(rows[0]).toMatchObject({ contacts: 16, customers: 2.88, signal: 'green' })
    expect(rows[0].cac).toBeCloseTo(13888.89, 2)
    expect(rows[1]).toMatchObject({ customers: 2, cac: 0, signal: 'free', isBest: true })
    expect(rows[2].isBest).toBe(false)
  })

  it('groups format ER by unique competitor share and global mean', () => {
    const rows = [
      ['A', 'Reels', 7], ['A', 'Пост со скидкой', .8], ['A', 'Карусель', 3],
      ['B', 'Пост со скидкой', 1], ['B', 'Карусель', 4],
      ['C', 'Пост со скидкой', .6], ['C', 'Карусель', 3.5], ['C', 'Сторис-опрос', 1],
      ['D', 'Пост со скидкой', .8],
    ].map(([competitor, format, er]) => ({ competitor, format, followers: 1000, reactions: Array(5).fill(er * 10), date: '2026-01-01' }))
    const result = analyzeCompetitorFormats(rows)
    expect(result.overallAverage).toBeCloseTo(2.411, 2)
    expect(result.formats.find(item => item.format === 'Reels')).toMatchObject({ competitorCount: 1, group: 'Взять и усилить' })
    expect(result.formats.find(item => item.format === 'Reels').averageEr).toBeCloseTo(7, 2)
    expect(result.formats.find(item => item.format === 'Карусель')).toMatchObject({ competitorCount: 3, group: 'Делать, но иначе' })
    expect(result.formats.find(item => item.format === 'Карусель').averageEr).toBeCloseTo(3.5, 2)
    expect(result.formats.find(item => item.format === 'Сторис-опрос').group).toBe('Тестировать осторожно')
    expect(result.formats.find(item => item.format === 'Пост со скидкой').group).toBe('Не копировать')
  })

  it('returns em dash-safe nulls for divide-by-zero and missing social metrics', () => {
    expect(calculateCanvas({ price: 0, unitCost: 100, taxRate: 0, commissionRate: 0, paymentType: 'multiple', purchasesPerYear: 0, years: 0, monthlyBudget: 0, targetCustomers: 0 }).ltv).toBe(0)
    expect(evaluateChannels([{ name: 'X', model: 'paid', budget: 0, costPerContact: 0, conversion: 0 }], { ltv: 10, targetCustomers: 1 })[0].cac).toBeNull()
    expect(analyzeCompetitorFormats([{ competitor: 'A', format: 'Reels', followers: 0, reactions: [20] }]).overallAverage).toBeNull()
  })

  it('passes every control calculation from section 11 of the assignment', () => {
    expect(runControlTest().values.every(row => row.passed)).toBe(true)
  })
})
