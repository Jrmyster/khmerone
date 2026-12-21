// Scale cash inputs in a single currency. These are scenarios, never live quotes.
type Formula = [string, string, string, (...x: number[]) => number[]];
export const plans: Record<string, Formula> = {
  loan: [
    'Principal|Annual rate %|Months',
    'ប្រាក់ដើម|ការប្រាក់ប្រចាំឆ្នាំ %|ខែ',
    'Monthly/ប្រចាំខែ|Total/សរុប|Interest/ការប្រាក់',
    (p, r, n) => {
      const i = r / 1200,
        m = i ? (p * i) / -Math.expm1(-n * Math.log1p(i)) : p / n;
      return n && Number.isInteger(n) ? [m, n * m, n * m - p] : [];
    },
  ],
  salary: [
    'Hours|Rate per hour|Extra hours|Extra rate|Deductions',
    'ម៉ោង|ប្រាក់ក្នុងមួយម៉ោង|ម៉ោងបន្ថែម|អត្រាបន្ថែម|កាត់ទុក',
    'Gross/ប្រាក់សរុប|Net/ប្រាក់ទទួល',
    (h, r, o, s, d) => [h * r + o * s, h * r + o * s - d],
  ],
  split: [
    'Total ៛|People',
    'សរុប ៛|ចំនួនមនុស្ស',
    'Each ៛/ម្នាក់ ៛|Remaining ៛/សល់ ៛',
    (a, b) => (b && Number.isInteger(b) && Number.isInteger(a) ? [Math.floor(a / b), a % b] : []),
  ],
  goal: [
    'Target|Saved|Monthly saving',
    'គោលដៅ|សន្សំបាន|សន្សំក្នុងមួយខែ',
    'Remaining/ខ្វះ|Months/ខែ',
    (a, b, c) => [Math.max(0, a - b), a <= b ? 0 : Math.ceil((a - b) / c)],
  ],
  send: [
    'Total USD|A · fee USD|A · KHR per USD|B · fee USD|B · KHR per USD',
    'ដុល្លារសរុប|A · ថ្លៃដុល្លារ|A · រៀលក្នុងមួយដុល្លារ|B · ថ្លៃដុល្លារ|B · រៀលក្នុងមួយដុល្លារ',
    'A ៛|B ៛',
    (a, b, c, d, e) => (a >= Math.max(b, d) && c && e ? [(a - b) * c, (a - d) * e] : []),
  ],
  installments: [
    'Cash|Deposit|Payment|Payments|Other fees',
    'តម្លៃសាច់ប្រាក់|កក់|ប្រាក់មួយលើក|ចំនួនដង|ថ្លៃផ្សេង',
    'Paid over time/បង់សរុប|Extra vs cash/លើសសាច់ប្រាក់',
    (a, b, c, d, e) => (d && Number.isInteger(d) ? [b + c * d + e, b + c * d + e - a] : []),
  ],
  irrigation: [
    'Area m²|Depth mm',
    'ផ្ទៃដី m²|កម្ពស់ទឹក mm',
    'Litres/លីត្រ|m³',
    (a, b) => [a * b, (a * b) / 1000],
  ],
  seed: [
    'Area ha|kg per hectare|kg per bag',
    'ដី ha|គីឡូក្នុងមួយហិកតា|គីឡូក្នុងមួយបាវ',
    'kg|Bags/បាវ',
    (a, b, c) => [a * b, Math.ceil((a * b) / c - 1e-10)],
  ],
  pond: [
    'Length m|Width m|Mean depth m|Daily cost|Fixed monthly cost',
    'បណ្ដោយ m|ទទឹង m|ជម្រៅមធ្យម m|ចំណាយប្រចាំថ្ងៃ|ចំណាយថេរប្រចាំខែ',
    'm³|30 days/៣០ ថ្ងៃ',
    (a, b, c, d, e) => [a * b * c, 30 * d + e],
  ],
  equipment: [
    'Days|Rental per day|Buy price|Daily upkeep if owned',
    'ថ្ងៃ|ជួលមួយថ្ងៃ|តម្លៃទិញ|ថែទាំក្នុងមួយថ្ងៃ',
    'Rent/ជួល|Buy + upkeep/ទិញ និងថែទាំ',
    (a, b, c, d) => [a * b, c + a * d],
  ],
  appliance: [
    'Watts|Hours per day|Rate per kWh',
    'វ៉ាត់|ម៉ោងក្នុងមួយថ្ងៃ|ថ្លៃក្នុងមួយ kWh',
    'kWh · 30 days/kWh · ៣០ ថ្ងៃ|Cost/ថ្លៃ',
    (a, b, c) => (b <= 24 ? [a * b * 0.03, a * b * 0.03 * c] : []),
  ],
  materials: [
    'Surface m²|m² per piece or litre|Waste %|Unit price',
    'ផ្ទៃ m²|m² ក្នុងមួយដុំ ឬលីត្រ|ខាតបង់ %|តម្លៃឯកតា',
    'Whole units/ចំនួនឯកតាគត់|Cost/តម្លៃ',
    (a, b, c, d) => {
      const n = Math.ceil((a * (1 + c / 100)) / b - 1e-10);
      return [n, n * d];
    },
  ],
  solar: [
    'Watts per panel|Panels|Peak sun hours per day|Loss %|On-site use %|Rate per kWh',
    'វ៉ាត់ក្នុងមួយផ្ទាំង|ចំនួនផ្ទាំង|ម៉ោងពន្លឺខ្លាំងក្នុងមួយថ្ងៃ|បាត់បង់ %|ប្រើផ្ទាល់ %|ថ្លៃក្នុងមួយ kWh',
    'kWh · 30 days/kWh · ៣០ ថ្ងៃ|Avoided cost/ប្រាក់សន្សំ',
    (a, b, c, d, e, f) => {
      const k = a * b * c * (1 - d / 100) * 0.03;
      return d <= 100 && e <= 100 && c <= 24 && Number.isInteger(b) ? [k, ((k * e) / 100) * f] : [];
    },
  ],
  rent: [
    'A · rent|A · utilities|A · travel|A · deposit|B · rent|B · utilities|B · travel|B · deposit',
    'A · ជួល|A · ទឹកភ្លើង|A · ដំណើរ|A · កក់|B · ជួល|B · ទឹកភ្លើង|B · ដំណើរ|B · កក់',
    'A monthly/A ប្រចាំខែ|A first month/A ខែដំបូង|B monthly/B ប្រចាំខែ|B first month/B ខែដំបូង',
    (a, b, c, d, e, f, g, h) => [a + b + c, a + b + c + d, e + f + g, e + f + g + h],
  ],
  fuel: [
    'km per day|km per litre|Price per litre|Days per month',
    'គីឡូម៉ែត្រក្នុងមួយថ្ងៃ|គីឡូម៉ែត្រក្នុងមួយលីត្រ|ថ្លៃមួយលីត្រ|ថ្ងៃក្នុងមួយខែ',
    'Litres per day/លីត្រប្រចាំថ្ងៃ|Monthly cost/ថ្លៃប្រចាំខែ',
    (a, b, c, d) => (d <= 31 ? [a / b, (a / b) * c * d] : []),
  ],
  tuktuk: [
    'Fares|Fuel|Rent|Upkeep',
    'ប្រាក់ដឹក|ប្រេង|ជួល|ថែទាំ',
    'Costs/ចំណាយ|Net/សុទ្ធ',
    (a, b, c, d) => [b + c + d, a - b - c - d],
  ],
  trip: [
    'Travellers|Ticket per person|Vehicle hire|Fuel & fees',
    'អ្នកដំណើរ|ថ្លៃម្នាក់|ជួលយានយន្ត|ប្រេង និងសេវា',
    'Tickets/សំបុត្រ|Vehicle/យានយន្ត|Hire per person/ថ្លៃជួលក្នុងម្នាក់',
    (a, b, c, d) => (Number.isInteger(a) && a > 0 ? [a * b, c + d, (c + d) / a] : []),
  ],
  price: [
    'Unit cost|Selling price|Quantity',
    'ថ្លៃដើមមួយ|តម្លៃលក់|ចំនួន',
    'Profit/ចំណេញ|Markup %/អត្រាបន្ថែម %|Margin %/អត្រាចំណេញ %',
    (a, b, c) => [(b - a) * c, ((b - a) * 100) / a, ((b - a) * 100) / b],
  ],
};
for (const id of ['power', 'water']) {
  const unit = id === 'power' ? 'kWh' : 'm³';
  plans[id] = [
    'Previous ' + unit + '|Current ' + unit + '|Price per ' + unit + '|Fixed charge',
    'លេខចាស់ ' + unit + '|លេខថ្មី ' + unit + '|តម្លៃមួយ ' + unit + '|ថ្លៃថេរ',
    unit + '|Bill/ថ្លៃសរុប',
    (a, b, c, d) => (b >= a ? [b - a, (b - a) * c + d] : []),
  ];
}
export function compute(id: string, x: number[]) {
  const plan = plans[id];
  if (!plan || x.length !== plan[0].split('|').length || x.some((n) => !Number.isFinite(n) || n < 0))
    return [];
  const results = plan[3](...x);
  return results.every((v) => Number.isFinite(v) && Math.abs(v) < 1e13) ? results : [];
}

// Fictional teaching inputs only. Values follow each calculator's field order.
export const classExamples: Record<string, [number[], string, string]> = {
  loan: [
    [120000, 12, 12],
    'Compare total paid with principal over 12 equal months. No fees included.',
    'ប្រៀបធៀបការបង់សរុបនឹងប្រាក់ដើមក្នុង ១២ ខែស្មើគ្នា។ មិនរាប់សេវា។',
  ],
  salary: [
    [40, 5000, 2, 7500, 10000],
    'Regular pay + extra pay − deductions',
    'ប្រាក់ធម្មតា + បន្ថែម − កាត់ទុក',
  ],
  split: [
    [10000, 3],
    'Give each the same whole amount. Count the remainder.',
    'ចែកចំនួនគត់ស្មើគ្នា រួចរាប់ប្រាក់សល់។',
  ],
  goal: [
    [50000, 12000, 5000],
    'Divide the gap by monthly saving. Round up.',
    'ចែកប្រាក់ខ្វះនឹងប្រាក់សន្សំប្រចាំខែ។ បង្គត់ឡើង។',
  ],
  send: [
    [20, 1, 4000, 2, 4050],
    'Subtract each fee before multiplying by the sample rate.',
    'ដកថ្លៃសេវាមុនគុណនឹងអត្រាគំរូ។',
  ],
  installments: [
    [90000, 10000, 15000, 6, 2000],
    'Deposit + all payments + fees. Compare with cash.',
    'ប្រាក់កក់ + បង់រំលស់សរុប + សេវា។ ប្រៀបធៀបនឹងសាច់ប្រាក់។',
  ],
  irrigation: [
    [20, 5],
    '1 mm over 1 m² is one litre. Multiply depth by area.',
    '១ មម លើ ១ ម² គឺមួយលីត្រ។ គុណកម្ពស់នឹងផ្ទៃ។',
  ],
  seed: [
    [2, 55, 25],
    'Find kilograms first, then round up to whole bags.',
    'រកគីឡូក្រាមសិន រួចបង្គត់ឡើងជាបាវ។',
  ],
  pond: [
    [10, 5, 2, 2000, 5000],
    'Estimate volume using length × width × mean depth.',
    'ប៉ាន់មាឌតាមបណ្ដោយ × ទទឹង × ជម្រៅមធ្យម។',
  ],
  equipment: [
    [5, 10000, 80000, 1000],
    'Compare five days and ten days. Include upkeep.',
    'ប្រៀបធៀបប្រាំថ្ងៃ និងដប់ថ្ងៃ។ បូកថែទាំ។',
  ],
  appliance: [
    [40, 6, 700],
    'Watts × hours × 30 ÷ 1,000 gives kWh. Try an 80 W fan.',
    'វ៉ាត់ × ម៉ោង × ៣០ ÷ ១០០០ បាន kWh។ សាកកង្ហារ ៨០ W។',
  ],
  materials: [
    [20, 3, 10, 9000],
    'Add waste to area before dividing by coverage. Round up.',
    'បន្ថែមកាកសំណល់មុនចែកនឹងផ្ទៃក្នុងមួយឯកតា ហើយបង្គត់ឡើង។',
  ],
  solar: [
    [250, 4, 5, 20, 60, 700],
    'Subtract losses. Only count power used on site toward savings.',
    'ដកថាមពលបាត់បង់។ គិតប្រាក់សន្សំតែចំពោះថាមពលប្រើនៅទីតាំង។',
  ],
  rent: [
    [60, 10, 12, 60, 70, 10, 0, 140],
    'Compare monthly cost first, then include each deposit.',
    'ប្រៀបធៀបថ្លៃប្រចាំខែ រួចបូកប្រាក់កក់។',
  ],
  fuel: [
    [24, 40, 4200, 20],
    'Distance ÷ km per litre gives litres per day.',
    'ចម្ងាយចែកគីឡូម៉ែត្រក្នុងមួយលីត្រ បានលីត្រប្រចាំថ្ងៃ។',
  ],
  tuktuk: [
    [60000, 15000, 20000, 5000],
    'Fares − fuel − rent − upkeep. Halve fares and compare.',
    'ដកប្រេង ជួល និងថែទាំពីចំណូល។ សាកចំណូលពាក់កណ្ដាល។',
  ],
  trip: [
    [4, 15000, 60000, 10000],
    'Compare tickets and hire for four, then six people.',
    'ប្រៀបធៀបសំបុត្រ និងការជួលសម្រាប់បួននាក់ រួចប្រាំមួយនាក់។',
  ],
  price: [
    [2000, 2500, 10],
    'Markup uses cost. Margin uses selling price.',
    'អត្រាបន្ថែមធៀបនឹងថ្លៃដើម។ អត្រាចំណេញធៀបនឹងតម្លៃលក់។',
  ],
  power: [
    [120, 145, 700, 1000],
    'Subtract old reading, multiply by rate, add fixed fee.',
    'ដកលេខចាស់ គុណអត្រា បូកថ្លៃថេរ។',
  ],
  water: [
    [22, 28, 1000, 500],
    'Current minus previous gives usage. Try switching them.',
    'លេខថ្មីដកចាស់បានចំនួនប្រើ។ សាកប្តូរលំដាប់។',
  ],
};
