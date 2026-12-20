// Даты показываем по московскому времени: компания и учётная система работают по МСК,
// и одна и та же заявка должна выглядеть одинаково у всех покупателей.

const dateTime = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Moscow',
})

/** «2026-12-14T10:14:00+03:00» → «14 дек., 10:14» */
export function formatStageDate(iso: string): string {
  return dateTime.format(new Date(iso))
}
