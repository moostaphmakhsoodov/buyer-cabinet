import { PROCESSING_STAGES, stepState, type ProcessingStage } from '../lib/statuses'
import { formatStageDate } from '../lib/dates'
import { Icon } from './Icon'

interface Props {
  stage: ProcessingStage
  /** Когда начался каждый этап (ISO-строки). Показываем только пройденные и текущий. */
  startedAt: Partial<Record<ProcessingStage, string>>
}

/** Этапы обработки заявки: что пройдено и когда, что сейчас, что дальше. */
export function StatusTracker({ stage, startedAt }: Props) {
  return (
    <section className="card tracker-card" aria-labelledby="tracker-title">
      <h2 id="tracker-title" className="card__title">Ход обработки заявки</h2>
      <ol className="tracker">
        {PROCESSING_STAGES.map((s, index) => {
          const state = stepState(s.id, stage)
          const started = startedAt[s.id]
          const isCurrentStep = s.id === stage
          return (
            <li key={s.id} className={`tracker__step is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="tracker__dot" aria-hidden="true">
                {state === 'done' ? <Icon name="check" /> : index + 1}
              </span>
              <span className="tracker__text">
                <span className="tracker__name">{s.title}</span>
                {started && state !== 'upcoming' && (
                  <time className="tracker__date" dateTime={started}>
                    {isCurrentStep && state === 'current' ? `с ${formatStageDate(started)}` : formatStageDate(started)}
                  </time>
                )}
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
