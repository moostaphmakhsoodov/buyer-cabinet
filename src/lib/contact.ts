export interface Manager {
  name: string
  role: string
  email: string
  phone: string
  workingHours: string
  responseTime: string
  isFictional: boolean
}

/**
 * Ссылка «Написать менеджеру»: открывает почтовый клиент с уже заполненной темой и номером заявки,
 * чтобы менеджеру не пришлось искать, о каком заказе речь.
 */
export function managerMailto(manager: Manager, orderNumber: string, stageTitle: string): string {
  const subject = `Вопрос по заявке №${orderNumber}`
  const body = [
    'Здравствуйте!',
    '',
    `Пишу по заявке №${orderNumber} (сейчас: «${stageTitle}»).`,
    '',
    'Мой вопрос: ',
  ].join('\n')
  return `mailto:${manager.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

/** «+7 000 000-00-00» → «tel:+70000000000» */
export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
