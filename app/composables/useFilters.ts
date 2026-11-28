import { applyFilters, defaultFilters, GRADES, summarizeBalance, summarizeTrade } from '~/utils/summary'
import type { Filters } from '~/utils/summary'

/**
 * ค่า filter + ผลสรุปตาม filter
 * ใช้ useState เพื่อให้ทั้ง 3 หน้าใช้ filter ชุดเดียวกัน (เปลี่ยนหน้าแล้ว filter ยังอยู่)
 */
export function useFilters() {
  const stock = useStock()
  const filters = useState<Filters>('filters', defaultFilters)

  // ใช้ Object.assign เพื่อคง object เดิม (component ที่ถือ reference ไว้จะยังอัปเดตตาม)
  function reset() {
    Object.assign(filters.value, defaultFilters())
  }

  const activeCount = computed(() => {
    const f = filters.value
    return [
      f.dateFrom || f.dateTo,
      f.categoryId,
      f.subCategoryId,
      f.orderId.trim(),
      typeof f.priceMin === 'number' || typeof f.priceMax === 'number',
      f.grades.length,
    ].filter(Boolean).length
  })

  // เกรดที่จะแสดงเป็นคอลัมน์ในตาราง
  const visibleGrades = computed(() => {
    const g = filters.value.grades
    return g.length ? GRADES.filter(x => g.includes(x)) : GRADES
  })

  const filteredLines = computed(() => applyFilters(stock.lineItems, filters.value))
  const buyLines = computed(() => filteredLines.value.filter(l => l.type === 'buy'))
  const sellLines = computed(() => filteredLines.value.filter(l => l.type === 'sell'))

  const buySummary = computed(() => summarizeTrade(buyLines.value))
  const sellSummary = computed(() => summarizeTrade(sellLines.value))
  const balanceSummary = computed(() => summarizeBalance(filteredLines.value))

  // reactive(): ใช้ใน template ได้ตรงๆ เช่น filter.buySummary.grand
  return reactive({ filters, reset, activeCount, visibleGrades, buyLines, sellLines, buySummary, sellSummary, balanceSummary })
}
