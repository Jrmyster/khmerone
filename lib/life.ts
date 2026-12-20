export function latin(s: string) {
  return s.replace(/[០-៩]/g, (c) => String(c.charCodeAt(0) - 0x17e0));
}
export function amount(s = '', places = 2) {
  const value = latin(s.trim());
  if (!/^\d{1,10}(\.\d+)?$/.test(value) || (value.split('.')[1]?.length || 0) > places) return NaN;
  return Number(value);
}
export function change(price: string, riel: string, dollars: string, rate: string) {
  const [p, r, d, x] = [amount(price, 0), amount(riel || '0', 0), amount(dollars || '0'), amount(rate, 0)];
  const total = (r - p) * 100 + Math.round(d * 100) * x;
  return p > 0 && x > 0 && x <= 100000 && Number.isSafeInteger(total) ? total / 100 : NaN;
}
const digits = ['សូន្យ', 'មួយ', 'ពីរ', 'បី', 'បួន', 'ប្រាំ', 'ប្រាំមួយ', 'ប្រាំពីរ', 'ប្រាំបី', 'ប្រាំបួន'];
export function words(n: number): string {
  if (!Number.isSafeInteger(n) || n < 0) return '';
  if (n < 10) return digits[n];
  const rest = (unit: number) => (n % unit ? words(n % unit) : '');
  if (n < 100)
    return (
      ['', 'ដប់', 'ម្ភៃ', 'សាមសិប', 'សែសិប', 'ហាសិប', 'ហុកសិប', 'ចិតសិប', 'ប៉ែតសិប', 'កៅសិប'][Math.floor(n / 10)] +
      rest(10)
    );
  for (const [unit, label] of [
    [1000000, 'លាន'],
    [100000, 'សែន'],
    [10000, 'ម៉ឺន'],
    [1000, 'ពាន់'],
    [100, 'រយ'],
  ] as const)
    if (n >= unit) return words(Math.floor(n / unit)) + label + rest(unit);
  return '';
}
export function repair(s: string, spaces: boolean) {
  // Conservative ordering fixes. Preserve authored zero-width word boundaries.
  const text = s
    .normalize('NFC')
    .replace(/\u200b{2,}/g, '\u200b')
    .replace(/([ក-អ])([\u17b6-\u17c5])(្[ក-អ])/gu, '$1$3$2')
    .replace(/([ក-អ])([\u17c6\u17c7])([\u17b6-\u17c5])/gu, '$1$3$2');
  return spaces ? text.replace(/[ \t]+/g, ' ').replace(/^ +| +$/gm, '') : text;
}
export function harvest(area: number, yieldKg: number, bag: number, price: number, cost: number) {
  const kg = area * yieldKg;
  if (
    ![area, yieldKg, bag, price, cost].every(Number.isFinite) ||
    Math.min(area, yieldKg, bag) <= 0 ||
    Math.min(price, cost) < 0 ||
    kg > 1e9 ||
    kg * price > Number.MAX_SAFE_INTEGER
  )
    return null;
  return {
    kg,
    sacks: Math.ceil(Number((kg / bag).toFixed(8))),
    sales: kg * price,
    net: kg * price - cost,
    minimum: Math.ceil(cost / kg),
  };
}
export function areaM2(a: number, b: number, triangle: boolean) {
  return a > 0 && b > 0 && a <= 100000 && b <= 100000 ? (a * b) / (triangle ? 2 : 1) : NaN;
}
