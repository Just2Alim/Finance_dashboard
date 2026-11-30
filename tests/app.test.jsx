import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App.jsx'

afterEach(() => { cleanup(); localStorage.clear() })

describe('FIELDNOTE workspace', () => {
  it('opens the resale inventory and shows no fabricated stock figures', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Партии и остатки/ }))
    expect(screen.getByRole('heading', { name: 'Партии и остатки' })).toBeTruthy()
    expect(screen.getByText(/пока нет — мы не подставляли выдуманное количество/)).toBeTruthy()
  })

  it('turns a content plan item into an assignable team task', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: /Контент-план/ }))
    const contentTable = screen.getByRole('table')
    await user.click(within(contentTable).getAllByRole('button', { name: /Создать задачу из плана/ })[0])
    expect(screen.getByDisplayValue(/Подготовить: Проверить спрос и понятность предложения/)).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Командные задачи' })).toBeTruthy()
    expect(within(contentTable).getAllByRole('row')).toHaveLength(19)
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

  it('shows the GTM conclusion and the full specification control test', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: /GTM-итог/ }))
    expect(screen.getByRole('heading', { name: 'Итог и решение команды' })).toBeTruthy()
    expect(screen.getByText('8 / 8 пройдено')).toBeTruthy()
  })
})
