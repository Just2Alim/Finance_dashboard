import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App.jsx'

afterEach(() => { cleanup(); localStorage.clear() })

describe('FIELDNOTE workspace', () => {
  it('opens the planned resale inventory with complete unit cost inputs', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Партии и остатки/ }))
    expect(screen.getByRole('heading', { name: 'Партии и остатки' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Состав плановой партии' })).toBeTruthy()
    expect(screen.getByDisplayValue('План · блюдца для украшений')).toBeTruthy()
    expect(screen.getByText('223 500 ₸')).toBeTruthy()
  })

  it('turns a content plan item into an assignable team task', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: /Контент-план/ }))
    const contentTable = screen.getByRole('table')
    await user.click(within(contentTable).getAllByRole('button', { name: /Создать задачу из плана/ })[0])
    expect(screen.getByDisplayValue(/Подготовить: 3–5 готовых моделей/)).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Командные задачи' })).toBeTruthy()
    expect(within(contentTable).getAllByRole('row')).toHaveLength(31)
  })

  it('shows the required GTM canvas and derives the resale LTV and CAC', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: /Канвас GTM/ }))
    expect(screen.getByRole('heading', { name: 'Канвас проекта' })).toBeTruthy()
    expect(screen.getByLabelText('Тип проекта').value).toBe('goods')
    expect(screen.getAllByText('3 525 ₸').length).toBeGreaterThan(0)
    expect(screen.getAllByText('1 175 ₸').length).toBeGreaterThan(0)
  })

  it('shows the requirements-based GTM conclusion and 30-day orientir checks', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: /GTM-итог/ }))
    expect(screen.getByRole('heading', { name: 'Итог и решение команды' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Соцсети и баннерная реклама' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Формат и оффер' })).toBeTruthy()
    expect(screen.getAllByText('ИИ может рекомендовать, но итоговое решение всегда за человеком.').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Ориентир').length).toBeGreaterThan(0)
  })

  it('loads five suitable channels while keeping the monthly marketing cap', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: 'Каналы' }))
    expect(screen.getByDisplayValue('Блогеры и нишевые каналы')).toBeTruthy()
    expect(screen.getByDisplayValue('Партнёрства с цветочными и gift-магазинами')).toBeTruthy()
    expect(screen.getByText('Плановые расходы / бюджет').parentElement.textContent.replace(/\u00a0/g, ' ')).toContain('4 000 ₸')
  })

  it('fills the channel forecast when an earlier saved workspace is opened', async () => {
    localStorage.setItem('fieldnote-business-v1', JSON.stringify({
      sourceDataVersion: 11,
      channels: [
        { name: 'Соцсети и баннерная реклама', model: 'paid', budget: 4000, costPerContact: 0, conversion: 0 },
        { name: 'Сообщество', model: 'free', expectedContacts: 0, conversion: 0 },
        { name: 'Готовые площадки · Kaspi / маркетплейсы', model: 'free', expectedContacts: 0, conversion: 0 },
      ],
      lots: [],
      contentPlan: [],
      experiments: [],
    }))
    const user = userEvent.setup()
    render(<App />)
    await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: /GTM-итог/ }))
    expect(screen.getByText('Соцсети и баннерная реклама · первый тест')).toBeTruthy()
    expect(screen.getAllByText('Сообщество').length).toBeGreaterThan(0)
  })

  it('updates the channel chart when the conversion assumption changes', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: 'Каналы' }))
    const conversion = screen.getAllByLabelText(/Конверсия контакта/)[0]
    await user.clear(conversion)
    await user.type(conversion, '10')
    expect(screen.getByRole('img', { name: /Соцсети и баннерная реклама: 2\.0 \/ мес\./ })).toBeTruthy()
  })
})
