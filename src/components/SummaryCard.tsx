import type { Invoice } from '../types'
import type { OrderTotals } from '../lib/order'
import { formatRub, plural } from '../lib/money'
import { PAYMENT_LABELS, type PaymentStatus } from '../lib/statuses'
import { Icon } from './Icon'

interface Props {
  totals: OrderTotals
  payment: PaymentStatus
  invoice: Invoice
  invoiceAvailable: boolean
}

/** Итог, оплата и счёт. Оплата показана отдельным статусом, независимо от этапа обработки. */
export function SummaryCard({ totals, payment, invoice, invoiceAvailable }: Props) {
  const paymentInfo = PAYMENT_LABELS[payment]
  const invoiceHref = `${import.meta.env.BASE_URL}materials/${invoice.filename}`
  const pendingWord = plural(totals.pendingCount, ['позиция', 'позиции', 'позиций'])

  return (
    <section className="card summary" aria-labelledby="summary-title">
      <h2 id="summary-title" className="card__title">Сумма и оплата</h2>

      {totals.pricedCount > 0 ? (
        <div className="summary__total">
          <span className="summary__caption">
            {!invoiceAvailable
              ? `Предварительно, по подобранным: ${totals.pricedCount} из ${totals.totalCount}`
              : totals.pendingCount > 0
                ? `Итого по подобранным: ${totals.pricedCount} из ${totals.totalCount}`
                : 'Итого по заявке'}
          </span>
          <span className="summary__amount">{formatRub(totals.pricedKopecks)}</span>
          <span className="summary__vat">Учебная сумма, НДС отдельно не начисляется</span>
        </div>
      ) : (
        <div className="summary__total">
          <span className="summary__caption">Итого</span>
          <span className="summary__amount summary__amount--empty">Рассчитаем после подбора</span>
        </div>
      )}

      {totals.pendingCount > 0 && totals.pricedCount > 0 && (
        <p className="notice notice--warning">
          <Icon name="alert" size={18} />
          <span>
            Итог может вырасти: ещё {totals.pendingCount} {pendingWord} {totals.pendingCount === 1 ? 'ждёт' : 'ждут'} подбора
            и в сумму не {totals.pendingCount === 1 ? 'входит' : 'входят'}.
            {invoiceAvailable &&
              (totals.pendingCount === 1
                ? ' Её стоимость выставим отдельным счётом — ждать её для оплаты не нужно.'
                : ' Их стоимость выставим отдельным счётом — ждать их для оплаты не нужно.')}
          </span>
        </p>
      )}

      <div className="summary__row">
        <span className="summary__row-label">Оплата</span>
        <span className={`chip chip--${paymentInfo.tone}`}>{paymentInfo.title}</span>
      </div>
      <p className="summary__hint">{paymentInfo.hint}</p>

      {invoiceAvailable ? (
        <div className="invoice">
          <a className="button button--primary" href={invoiceHref} download={`Счёт-${invoice.number}.pdf`}>
            <Icon name="download" />
            Скачать счёт (PDF)
          </a>
          <p className="invoice__meta">
            Счёт {invoice.number} · {totals.pricedCount} {plural(totals.pricedCount, ['позиция', 'позиции', 'позиций'])} на{' '}
            {formatRub(totals.pricedKopecks)}
          </p>
          {invoice.isTraining && <p className="invoice__training">{invoice.note}</p>}
        </div>
      ) : (
        <div className="invoice">
          <button type="button" className="button" disabled>
            <Icon name="clock" />
            Счёт готовится
          </button>
          <p className="invoice__meta">Станет доступен после подбора товаров.</p>
        </div>
      )}
    </section>
  )
}
