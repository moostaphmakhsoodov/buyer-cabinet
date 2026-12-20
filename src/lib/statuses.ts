import type { Order, OrderItem } from '../types'

/**
 * Два независимых трека:
 *  1) обработка заявки (что делает компания с заказом);
 *  2) оплата (что происходит с деньгами покупателя).
 * Покупатель видит их отдельно, чтобы «счёт выставлен» не путался с «оплачено».
 */

export type ProcessingStage =
  | 'received'
  | 'matching'
  | 'offer_ready'
  | 'assembling'
  | 'shipped'
  | 'completed'

export type PaymentStatus = 'not_required' | 'unpaid' | 'checking' | 'paid'

export interface StageInfo {
  id: ProcessingStage
  title: string
  /** Что происходит на этом этапе — одной фразой, языком покупателя */
  description: string
}

export const PROCESSING_STAGES: StageInfo[] = [
  { id: 'received', title: 'Заявка получена', description: 'Мы получили ваш список товаров и взяли заявку в работу.' },
  { id: 'matching', title: 'Подбираем товары', description: 'Подбираем товары у поставщиков, уточняем цены и сроки.' },
  { id: 'offer_ready', title: 'Счёт готов', description: 'Подобранные товары и счёт ждут вашей проверки и оплаты.' },
  { id: 'assembling', title: 'Собираем заказ', description: 'Оплата получена. Заказываем товары и готовим отгрузку.' },
  { id: 'shipped', title: 'Передан в доставку', description: 'Заказ отгружен и едет к вам.' },
  { id: 'completed', title: 'Заказ выполнен', description: 'Товары получены. Спасибо за заказ!' },
]

export const PAYMENT_LABELS: Record<PaymentStatus, { title: string; tone: Tone; hint: string }> = {
  not_required: { title: 'Оплата пока не нужна', tone: 'neutral', hint: 'Счёт появится, когда мы подберём товары.' },
  unpaid: { title: 'Не оплачено', tone: 'action', hint: 'Счёт выставлен и ждёт оплаты.' },
  checking: { title: 'Проверяем платёж', tone: 'info', hint: 'Сверяем поступление денег. Сообщим, когда оплата подтвердится.' },
  paid: { title: 'Оплачено', tone: 'success', hint: 'Оплата подтверждена.' },
}

export type Tone = 'neutral' | 'info' | 'action' | 'success' | 'warning'

export interface NextAction {
  /** true — от покупателя нужно действие */
  required: boolean
  title: string
  text: string
}

export interface Scenario {
  id: string
  /** Короткое имя для переключателя демо-состояний */
  label: string
  stage: ProcessingStage
  payment: PaymentStatus
  invoiceAvailable: boolean
  /** Какие позиции в этом состоянии уже подобраны (по id). null — как в order.json */
  matchedIds: number[] | null
  action: NextAction
}

/**
 * Демо-состояния. «offer_ready» — ровно данные из order.json (9 из 10 подобраны, счёт выставлен,
 * не оплачено). Остальные состояния моделируют, как та же заявка выглядит раньше и позже.
 * Цены и названия нигде не выдумываются: в ранних состояниях часть позиций просто ещё не подобрана.
 */
export const SCENARIOS: Scenario[] = [
  {
    id: 'received',
    label: 'Получена',
    stage: 'received',
    payment: 'not_required',
    invoiceAvailable: false,
    matchedIds: [],
    action: {
      required: false,
      title: 'Ничего делать не нужно',
      text: 'Менеджер уже взял заявку в работу. Мы сообщим на почту, когда подберём товары и подготовим счёт.',
    },
  },
  {
    id: 'matching',
    label: 'Подбор',
    stage: 'matching',
    payment: 'not_required',
    invoiceAvailable: false,
    matchedIds: [1, 2, 3, 4, 5, 6],
    action: {
      required: false,
      title: 'Ничего делать не нужно',
      text: 'Подбираем товары у поставщиков. Уже подобранные позиции видны ниже — цены по ним предварительные до выставления счёта.',
    },
  },
  {
    id: 'offer_ready',
    label: 'Счёт готов (сейчас)',
    stage: 'offer_ready',
    payment: 'unpaid',
    invoiceAvailable: true,
    matchedIds: null,
    action: {
      required: true,
      title: 'Проверьте товары и оплатите счёт',
      text: 'Сверьте подобранные товары со своей заявкой и оплатите счёт. Если что-то не подходит — напишите менеджеру до оплаты.',
    },
  },
  {
    id: 'checking',
    label: 'Платёж на проверке',
    stage: 'offer_ready',
    payment: 'checking',
    invoiceAvailable: true,
    matchedIds: null,
    action: {
      required: false,
      title: 'Платёж отправлен — ждём поступления',
      text: 'Как только деньги поступят, начнём собирать заказ. Ничего делать не нужно.',
    },
  },
  {
    id: 'assembling',
    label: 'Сборка',
    stage: 'assembling',
    payment: 'paid',
    invoiceAvailable: true,
    matchedIds: null,
    action: {
      required: false,
      title: 'Оплата получена, собираем заказ',
      text: 'Сроки отгрузки указаны у каждой позиции и считаются с даты оплаты.',
    },
  },
  {
    id: 'shipped',
    label: 'В доставке',
    stage: 'shipped',
    payment: 'paid',
    invoiceAvailable: true,
    matchedIds: null,
    action: {
      required: false,
      title: 'Заказ в пути',
      text: 'Проверьте товары при получении и подпишите документы у водителя.',
    },
  },
  {
    id: 'completed',
    label: 'Выполнен',
    stage: 'completed',
    payment: 'paid',
    invoiceAvailable: true,
    matchedIds: null,
    action: {
      required: false,
      title: 'Заказ выполнен',
      text: 'Закрывающие документы доступны у менеджера. Будем рады новым заявкам.',
    },
  },
]

export const DEFAULT_SCENARIO_ID = 'offer_ready'

export function findScenario(id: string | null): Scenario {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS.find((s) => s.id === DEFAULT_SCENARIO_ID)!
}

/** Позиции заявки в выбранном состоянии: в ранних состояниях часть ещё не подобрана. */
export function itemsForScenario(order: Order, scenario: Scenario): OrderItem[] {
  if (scenario.matchedIds === null) return order.items
  const matched = new Set(scenario.matchedIds)
  return order.items.map((item) =>
    matched.has(item.id) && item.status === 'matched'
      ? item
      : {
          ...item,
          status: 'pending',
          supplierName: null,
          supplierSku: null,
          unitPriceKopecks: null,
          lineTotalKopecks: null,
          shippingEta: null,
        },
  )
}

export type StepState = 'done' | 'current' | 'upcoming'

export function stepState(stage: ProcessingStage, current: ProcessingStage): StepState {
  const order = PROCESSING_STAGES.map((s) => s.id)
  const a = order.indexOf(stage)
  const b = order.indexOf(current)
  if (a < b) return 'done'
  if (a === b) return current === 'completed' ? 'done' : 'current'
  return 'upcoming'
}

/** Даты начала этапов, известные к текущему моменту: будущие этапы ещё не наступили. */
export function stageDatesUpTo(
  history: Partial<Record<ProcessingStage, string>>,
  current: ProcessingStage,
): Partial<Record<ProcessingStage, string>> {
  const result: Partial<Record<ProcessingStage, string>> = {}
  for (const s of PROCESSING_STAGES) {
    if (history[s.id]) result[s.id] = history[s.id]
    if (s.id === current) break
  }
  return result
}
