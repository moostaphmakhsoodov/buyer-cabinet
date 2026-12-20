import { PROCESSING_STAGES, stepState, type ProcessingStage } from '../lib/statuses'
import { Icon } from './Icon'

interface Props {
  stage: ProcessingStage
}

/** Этапы обработки заявки: что пройдено, что сейчас, что дальше. */
export function StatusTracker({ stage }: Props) {
  return (
    <section className="card tracker-card" aria-labelledby="tracker-title">
      <h2 id="tracker-title" className="card__title">Ход обработки заявки</h2>
      <ol className="tracker">
        {PROCESSING_STAGES.map((s, index) => {
          const state = stepState(s.id, stage)
          return (
            <li key={s.id} className={`tracker__step is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="tracker__dot" aria-hidden="true">
                {state === 'done' ? <Icon name="check" /> : index + 1}
              </span>
              <span className="tracker__text">
                <span className="tracker__name">{s.title}</span>
                {state === 'current' && <span className="tracker__desc">{s.description}</span>}
                <span className="visually-hidden">
                  {state === 'done' ? ' — пройдено' : state === 'current' ? ' — текущий этап' : ' — впереди'}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
