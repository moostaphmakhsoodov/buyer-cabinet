// Деньги храним и считаем в копейках (целые числа), в рубли переводим только при показе.

const rubWhole = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const rubFraction = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** 13178600 → «131 786 ₽»; 12345 → «123,45 ₽» */
export function formatRub(kopecks: number): string {
  const formatter = kopecks % 100 === 0 ? rubWhole : rubFraction
  return formatter.format(kopecks / 100)
}

/** Склонение: plural(3, ['позиция', 'позиции', 'позиций']) → «позиции» */
export function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1]
  return forms[2]
}
