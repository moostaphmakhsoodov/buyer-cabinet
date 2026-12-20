import { useEffect, useMemo, useState } from 'react'
import orderData from './data/order.json'
import managerData from './data/manager.json'
import historyData from './data/history.json'
import type { Order } from './types'
import { managerMailto, type Manager } from './lib/contact'
import { calcTotals, validateOrder } from './lib/order'
import {
  PAYMENT_LABELS,
  PROCESSING_STAGES,
  findScenario,
  itemsForScenario,
  stageDatesUpTo,
  type ProcessingStage,
} from './lib/statuses'
import { DemoSwitcher } from './components/DemoSwitcher'
import { StatusTracker } from './components/StatusTracker'
import { ItemsList } from './components/ItemsList'
import { SummaryCard } from './components/SummaryCard'
import { PayerCard } from './components/PayerCard'
import { ManagerCard } from './components/ManagerCard'
import { Icon } from './components/Icon'

const order = orderData as Order
const manager = managerData as Manager
const stageHistory = historyData.stageStartedAt as Partial<Record<ProcessingStage, string>>

if (import.meta.env.DEV) {
  const problems = validateOrder(order)
  if (problems.length) console.warn('Данные заявки не сходятся:', problems)
}

function readStateFromUrl(): string | null {
  return new URLSearchParams(window.location.search).get('state')
}

export default function App() {
  const [scenarioId, setScenarioId] = useState(() => findScenario(readStateFromUrl()).id)
  const scenario = findScenario(scenarioId)

  // Состояние в адресе: ссылку на конкретный экран можно отправить проверяющему.
  useEffect(() => {
    const url = new URL(window.location.href)
    url.searchParams.set('state', scenario.id)
    window.history.replaceState(null, '', url)
  }, [scenario.id])

  const items = useMemo(() => itemsForScenario(order, scenario), [scenario])
  const totals = useMemo(() => calcTotals(items), [items])
  const stage = PROCESSING_STAGES.find((s) => s.id === scenario.stage)!
  const payment = PAYMENT_LABELS[scenario.payment]

  return (
    <>
      <DemoSwitcher value={scenario.id} onChange={setScenarioId} />

      <header className="topbar">
        <div className="container topbar__inner">
          <span className="brand">
            <span className="brand__mark" aria-hidden="true">УП</span>
            Учебный поставщик
          </span>
          <span className="topbar__section">Кабинет покупателя</span>
        </div>
      </header>

      <main className="container page">
        <section className="hero" aria-labelledby="order-title">
          <div className="hero__head">
            <h1 id="order-title">Заявка №{order.number}</h1>
            <div className="hero__chips">
              <span className="chip chip--info">{stage.title}</span>
              <span className={`chip chip--${payment.tone}`}>{payment.title}</span>
            </div>
          </div>
          <p className="hero__sub">{order.payer.name}</p>

          <div className={`action${scenario.action.required ? ' action--required' : ''}`} role="status">
            <span className="action__icon">
              <Icon name={scenario.action.required ? 'alert' : 'info'} size={22} />
            </span>
            <div className="action__body">
              <p className="action__kicker">{scenario.action.required ? 'Нужно ваше действие' : 'Что дальше'}</p>
              <p className="action__title">{scenario.action.title}</p>
              <p className="action__text">{scenario.action.text}</p>
              <a className="action__link" href={managerMailto(manager, order.number, stage.title)}>
                <Icon name="mail" size={16} />
                Есть вопрос? Написать менеджеру
              </a>
            </div>
          </div>
        </section>

        <div className="layout">
          <div className="layout__main">
            <StatusTracker stage={scenario.stage} startedAt={stageDatesUpTo(stageHistory, scenario.stage)} />
            <ItemsList items={items} pricedCount={totals.pricedCount} pricesFinal={scenario.invoiceAvailable} />
          </div>
          <aside className="layout__side">
            <SummaryCard
              totals={totals}
              payment={scenario.payment}
              invoice={order.invoice}
              invoiceAvailable={scenario.invoiceAvailable}
            />
            <ManagerCard manager={manager} orderNumber={order.number} stageTitle={stage.title} />
            <PayerCard payer={order.payer} />
          </aside>
        </div>
      </main>

      <footer className="footer">
        <div className="container">Учебный прототип. Все реквизиты и документы вымышленные и не предназначены для оплаты.</div>
      </footer>
    </>
  )
}
