import { describe, expect, it } from 'vitest'
import orderData from '../data/order.json'
import type { Order } from '../types'
import { calcTotals, validateOrder } from './order'
import { formatRub, plural } from './money'
import { SCENARIOS, findScenario, itemsForScenario, stepState } from './statuses'

const order = orderData as Order
const clean = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ')

describe('данные заявки', () => {
  it('суммы строк и итог сходятся с order.json', () => {
    expect(validateOrder(order)).toEqual([])
  })

  it('итог по 9 подобранным позициям — 131 786 ₽, одна позиция ждёт подбора', () => {
    const totals = calcTotals(order.items)
    expect(totals.pricedKopecks).toBe(13178600)
    expect(totals.pricedCount).toBe(9)
    expect(totals.pendingCount).toBe(1)
    expect(clean(formatRub(totals.pricedKopecks))).toBe('131 786 ₽')
  })
})

describe('форматирование', () => {
  it('копейки показываются только когда они есть', () => {
    expect(clean(formatRub(203800))).toBe('2 038 ₽')
    expect(clean(formatRub(12345))).toBe('123,45 ₽')
  })

  it('склонение', () => {
    expect(plural(1, ['позиция', 'позиции', 'позиций'])).toBe('позиция')
    expect(plural(3, ['позиция', 'позиции', 'позиций'])).toBe('позиции')
    expect(plural(11, ['позиция', 'позиции', 'позиций'])).toBe('позиций')
  })
})

describe('демо-состояния', () => {
  it('по умолчанию открывается текущее состояние из order.json', () => {
    expect(findScenario(null).id).toBe('offer_ready')
    expect(findScenario('нет-такого').id).toBe('offer_ready')
  })

  it('в ранних состояниях цены не выдумываются: неподобранные позиции без цены', () => {
    const items = itemsForScenario(order, findScenario('matching'))
    const pending = items.filter((i) => i.status === 'pending')
    expect(pending.every((i) => i.lineTotalKopecks === null && i.supplierName === null)).toBe(true)
  })

  it('счёт доступен только после подбора, оплата отделена от обработки', () => {
    for (const s of SCENARIOS) {
      if (s.stage === 'received' || s.stage === 'matching') expect(s.invoiceAvailable).toBe(false)
      if (s.payment === 'paid') expect(['assembling', 'shipped', 'completed']).toContain(s.stage)
    }
  })

  it('этапы трекера', () => {
    expect(stepState('received', 'offer_ready')).toBe('done')
    expect(stepState('offer_ready', 'offer_ready')).toBe('current')
    expect(stepState('shipped', 'offer_ready')).toBe('upcoming')
    expect(stepState('completed', 'completed')).toBe('done')
  })
})

describe('написать менеджеру', () => {
  it('письмо содержит номер заявки в теме', async () => {
    const { managerMailto, phoneHref } = await import('./contact')
    const manager = (await import('../data/manager.json')).default
    const href = managerMailto(manager, '853933', 'Счёт готов')
    expect(href.startsWith('mailto:manager@example.com?subject=')).toBe(true)
    expect(decodeURIComponent(href)).toContain('Вопрос по заявке №853933')
    expect(phoneHref('+7 000 000-00-00')).toBe('tel:+70000000000')
  })
})

describe('история этапов', () => {
  it('даты идут по порядку этапов и показываются только до текущего', async () => {
    const history = (await import('../data/history.json')).default.stageStartedAt as Record<string, string>
    const { PROCESSING_STAGES, stageDatesUpTo } = await import('./statuses')
    const times = PROCESSING_STAGES.map((s) => new Date(history[s.id]).getTime())
    expect([...times].sort((a, b) => a - b)).toEqual(times)
    expect(Object.keys(stageDatesUpTo(history, 'offer_ready'))).toEqual(['received', 'matching', 'offer_ready'])
  })

  it('формат даты по Москве', async () => {
    const { formatStageDate } = await import('./dates')
    expect(clean(formatStageDate('2026-12-14T10:14:00+03:00'))).toBe('14 дек., 10:14')
  })
})
