import { SCENARIOS } from '../lib/statuses'

interface Props {
  value: string
  onChange: (id: string) => void
}

/** Панель для проверяющего: переключает демо-состояния заявки. Состояние сохраняется в URL (?state=…). */
export function DemoSwitcher({ value, onChange }: Props) {
  return (
    <div className="demo" role="region" aria-label="Демонстрация состояний заявки">
      <div className="container demo__inner">
        <span className="demo__label">Демо: состояние заявки</span>
        <div className="demo__options" role="radiogroup" aria-label="Состояние заявки">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={s.id === value}
              className={`demo__option${s.id === value ? ' is-active' : ''}`}
              onClick={() => onChange(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
