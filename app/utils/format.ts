const numberFormat = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 2 })

/** ตัวเลขทั่วไป (เช่น กก.): 1234.5 → "1,234.5" */
export const fmtNum = (n: number) => numberFormat.format(n)

/** จำนวนเงิน: 1234.5 → "฿1,234.5" · -500 → "-฿500" */
export const fmtBaht = (n: number) => `${n < 0 ? '-' : ''}฿${numberFormat.format(Math.abs(n))}`

/** ช่วงราคา (บาท/กก.): min === max แสดงค่าเดียว, ไม่มีข้อมูลแสดง "-" */
export function fmtPriceRange(min: number | null, max: number | null) {
  if (min === null || max === null) return '-'
  return min === max ? fmtBaht(min) : `${fmtBaht(min)} – ${fmtBaht(max)}`
}
