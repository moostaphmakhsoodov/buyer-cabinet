import type { OrderItem } from '../types'
import { formatRub } from '../lib/money'
import { Icon } from './Icon'

interface Props {
  items: OrderItem[]
  pricedCount: number
  /** До выставления счёта цены предварительные */
  pricesFinal: boolean
}

/**
 * Позиции заявки. Каждая строка показывает пару «что вы просили → что мы подобрали»,
 * чтобы разные названия у клиента и поставщика читались как одна позиция.
 */
export function ItemsList({ items, pricedCount, pricesFinal }: Props) {
  return (
    <section className="card items-card" aria-labelledby="items-title">
      <div className="card__head">
        <h2 id="items-title" className="card__title">Товары по заявке</h2>
        <span className="card__meta">
          Подобрано {pricedCount} из {items.length}
        </span>
      </div>
      {!pricesFinal && pricedCount > 0 && (
        <p className="items__note">Цены предварительные: окончательные будут в счёте.</p>
      )}
      <ol className="items">
        {items.map((item) => (
          <li key={item.id} className={`item${item.status === 'pending' ? ' item--pending' : ''}`}>
            <span className="item__num" aria-label={`Позиция ${item.id}`}>{item.id}</span>

            <div className="item__names">
              <p className="item__client">
                <span className="item__label">В вашей заявке</span>
                {item.clientName}
              </p>
              {item.status === 'matched' && item.supplierName ? (
                <p className="item__supplier">
                  <span className="item__label">
                    <Icon name="arrow" size={14} /> Подобрали
                  </span>
                  <span className="item__supplier-name">{item.supplierName}</span>
                  {item.supplierSku && <span className="item__sku">Арт. {item.supplierSku}</span>}
                </p>
              ) : (
                <p className="item__pending">
                  <span className="chip chip--warning">
                    <Icon name="hourglass" size={14} /> Ожидает подбора
                  </span>
                  <span className="item__pending-text">
                    Ищем подходящий товар у поставщиков. Цена и срок появятся после подбора, в итоговую сумму позиция пока не входит.
                  </span>
                </p>
              )}
            </div>

            <dl className="item__figures">
              <div>
                <dt>Кол-во</dt>
                <dd>
                  {item.quantity} {item.unit}
                </dd>
              </div>
              <div>
                <dt>Цена</dt>
                <dd>{item.unitPriceKopecks !== null ? formatRub(item.unitPriceKopecks) : <span className="muted">уточняется</span>}</dd>
              </div>
              <div className="item__sum">
                <dt>Сумма</dt>
                <dd>{item.lineTotalKopecks !== null ? formatRub(item.lineTotalKopecks) : <span className="muted">уточняется</span>}</dd>
              </div>
            </dl>

            {item.status === 'matched' && (
              <p className="item__eta">
                <Icon name="truck" size={16} />
                {item.shippingEta ? `Отгрузка: ${item.shippingEta}` : 'Срок отгрузки уточняется'}
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
