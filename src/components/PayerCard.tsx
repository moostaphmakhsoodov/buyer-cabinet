import type { Payer } from '../types'

/** Реквизиты плательщика — те же, что будут в счёте. */
export function PayerCard({ payer }: { payer: Payer }) {
  return (
    <section className="card payer-card" aria-labelledby="payer-title">
      <h2 id="payer-title" className="card__title">Плательщик</h2>
      <dl className="payer">
        <div>
          <dt>Организация</dt>
          <dd>{payer.name}</dd>
        </div>
        <div>
          <dt>ИНН / КПП</dt>
          <dd>
            {payer.inn} / {payer.kpp}
          </dd>
        </div>
        <div>
          <dt>Адрес</dt>
          <dd>{payer.address}</dd>
        </div>
        <div>
          <dt>Эл. почта</dt>
          <dd>
            <a href={`mailto:${payer.email}`}>{payer.email}</a>
          </dd>
        </div>
      </dl>
      {payer.isFictional && <p className="payer__note">{payer.note}</p>}
    </section>
  )
}
