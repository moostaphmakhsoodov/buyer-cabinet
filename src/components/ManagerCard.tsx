import { managerMailto, phoneHref, type Manager } from '../lib/contact'
import { Icon } from './Icon'

interface Props {
  manager: Manager
  orderNumber: string
  stageTitle: string
}

/** Контакт ответственного менеджера: письмо с готовой темой или звонок. */
export function ManagerCard({ manager, orderNumber, stageTitle }: Props) {
  const initials = manager.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)

  return (
    <section className="card manager-card" aria-labelledby="manager-title">
      <h2 id="manager-title" className="card__title">Ваш менеджер</h2>
      <div className="manager">
        <span className="manager__avatar" aria-hidden="true">{initials}</span>
        <div>
          <p className="manager__name">{manager.name}</p>
          <p className="manager__role">{manager.role}</p>
        </div>
      </div>
      <a className="button button--secondary manager__write" href={managerMailto(manager, orderNumber, stageTitle)}>
        <Icon name="mail" />
        Написать менеджеру
      </a>
      <p className="manager__contacts">
        <a href={phoneHref(manager.phone)}>{manager.phone}</a>
        <span aria-hidden="true"> · </span>
        <a href={`mailto:${manager.email}`}>{manager.email}</a>
      </p>
      <p className="manager__hours">
        {manager.workingHours}. {manager.responseTime}.
      </p>
      {manager.isFictional && <p className="payer__note">Учебные контакты.</p>}
    </section>
  )
}
