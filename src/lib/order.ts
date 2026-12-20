import type { Order, OrderItem } from '../types'

export interface OrderTotals {
  /** Сумма только по подобранным (оценённым) позициям, в копейках */
  pricedKopecks: number
  pricedCount: number
  pendingCount: number
  totalCount: number
}

export function isPriced(item: OrderItem): boolean {
  return item.status === 'matched' && item.lineTotalKopecks !== null
}

/** Итог считаем сами из строк, а не берём готовое число из данных. */
export function calcTotals(items: OrderItem[]): OrderTotals {
  const priced = items.filter(isPriced)
  return {
    pricedKopecks: priced.reduce((sum, item) => sum + (item.lineTotalKopecks ?? 0), 0),
    pricedCount: priced.length,
    pendingCount: items.length - priced.length,
    totalCount: items.length,
  }
}

/**
 * Проверка согласованности учебных данных: сумма строки = цена × количество,
 * итог по строкам = totalKopecks. Возвращает список найденных расхождений.
 */
export function validateOrder(order: Order): string[] {
  const problems: string[] = []
  for (const item of order.items) {
    if (item.unitPriceKopecks !== null && item.lineTotalKopecks !== null) {
      const expected = item.unitPriceKopecks * item.quantity
      if (expected !== item.lineTotalKopecks) {
        problems.push(`Позиция ${item.id}: ${item.lineTotalKopecks} ≠ ${expected}`)
      }
    }
  }
  const totals = calcTotals(order.items)
  if (totals.pricedKopecks !== order.totalKopecks) {
    problems.push(`Итог: ${totals.pricedKopecks} ≠ ${order.totalKopecks}`)
  }
  return problems
}
