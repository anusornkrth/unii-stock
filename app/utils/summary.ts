import type { Grade, LineItem } from '~/types/api'

export const GRADES: Grade[] = ['A', 'B', 'C', 'D']

// ---------------------------------------------------------------- filters
export type OrderIdMode = 'contains' | 'exact'

export interface Filters {
  dateFrom: string // YYYY-MM-DD
  dateTo: string
  categoryId: string
  subCategoryId: string
  orderId: string
  orderIdMode: OrderIdMode
  priceMin: number | '' | null
  priceMax: number | '' | null
  grades: Grade[] // ว่าง = ทุกเกรด
}

export const defaultFilters = (): Filters => ({
  dateFrom: '',
  dateTo: '',
  categoryId: '',
  subCategoryId: '',
  orderId: '',
  orderIdMode: 'contains',
  priceMin: null,
  priceMax: null,
  grades: [],
})

const isNum = (v: unknown): v is number => typeof v === 'number' && !Number.isNaN(v)

/** กรองระดับแถว (1 แถว = 1 เกรดของ 1 สินค้าใน 1 ออเดอร์) ทุกเงื่อนไขเป็น AND */
export function applyFilters(lines: LineItem[], f: Filters): LineItem[] {
  const kw = f.orderId.trim().toLowerCase()
  return lines.filter((l) => {
    if (f.dateFrom && l.orderFinishedDate < f.dateFrom) return false
    if (f.dateTo && l.orderFinishedDate > f.dateTo) return false
    if (f.categoryId && l.categoryId !== f.categoryId) return false
    if (f.subCategoryId && l.subCategoryId !== f.subCategoryId) return false
    if (kw) {
      const id = l.orderId.toLowerCase()
      if (f.orderIdMode === 'exact' ? id !== kw : !id.includes(kw)) return false
    }
    if (isNum(f.priceMin) && l.price < f.priceMin) return false
    if (isNum(f.priceMax) && l.price > f.priceMax) return false
    if (f.grades.length && !f.grades.includes(l.grade)) return false
    return true
  })
}

// ---------------------------------------------------------------- ซื้อ / ขาย
export interface TradeRow {
  categoryId: string
  categoryName: string
  subCategoryId: string
  subCategoryName: string
  quantity: number
  total: number
  priceMin: number | null
  priceMax: number | null
  grades: Record<Grade, number>
  orderIds: string[] // ไม่ซ้ำ เรียงตามวันที่ (เก่า → ใหม่)
}

export interface TradeGroup {
  categoryId: string
  categoryName: string
  rows: TradeRow[]
  subtotal: TradeRow
}

interface Acc extends TradeRow { _orders: Map<string, string> }

function newAcc(l: Pick<LineItem, 'categoryId' | 'categoryName' | 'subCategoryId' | 'subCategoryName'>): Acc {
  return {
    categoryId: l.categoryId,
    categoryName: l.categoryName,
    subCategoryId: l.subCategoryId,
    subCategoryName: l.subCategoryName,
    quantity: 0,
    total: 0,
    priceMin: null,
    priceMax: null,
    grades: { A: 0, B: 0, C: 0, D: 0 },
    orderIds: [],
    _orders: new Map(),
  }
}

function add(acc: Acc, l: LineItem) {
  acc.quantity += l.quantity
  acc.total += l.total
  acc.grades[l.grade] += l.quantity
  acc.priceMin = acc.priceMin === null ? l.price : Math.min(acc.priceMin, l.price)
  acc.priceMax = acc.priceMax === null ? l.price : Math.max(acc.priceMax, l.price)
  acc._orders.set(l.orderId, l.orderFinishedDate)
}

function finish(acc: Acc): TradeRow {
  const { _orders, ...row } = acc
  row.orderIds = [..._orders.entries()]
    .sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]))
    .map(([id]) => id)
  return row
}

/** สรุปเป็นราย SubCategory ภายใต้ Category พร้อมยอดรวมแต่ละ Category และยอดรวมทั้งหมด */
export function summarizeTrade(lines: LineItem[]) {
  const subs = new Map<string, Acc>()
  const cats = new Map<string, Acc>()
  const grand = newAcc({ categoryId: '', categoryName: 'รวมทั้งหมด', subCategoryId: '', subCategoryName: '' })

  for (const l of lines) {
    if (!subs.has(l.subCategoryId)) subs.set(l.subCategoryId, newAcc(l))
    if (!cats.has(l.categoryId)) cats.set(l.categoryId, newAcc({ ...l, subCategoryId: '', subCategoryName: '' }))
    add(subs.get(l.subCategoryId)!, l)
    add(cats.get(l.categoryId)!, l)
    add(grand, l)
  }

  const groups: TradeGroup[] = [...cats.values()]
    .sort((a, b) => a.categoryId.localeCompare(b.categoryId))
    .map(cat => ({
      categoryId: cat.categoryId,
      categoryName: cat.categoryName,
      rows: [...subs.values()]
        .filter(s => s.categoryId === cat.categoryId)
        .sort((a, b) => a.subCategoryId.localeCompare(b.subCategoryId))
        .map(finish),
      subtotal: finish(cat),
    }))

  return { groups, grand: finish(grand) }
}

// ---------------------------------------------------------------- คงเหลือ
export interface BalanceRow {
  categoryId: string
  categoryName: string
  subCategoryId: string
  subCategoryName: string
  buyQty: number
  sellQty: number
  remainQty: number // = buyQty - sellQty
  buyTotal: number
  sellTotal: number
  remainTotal: number // = buyTotal - sellTotal
}

export interface BalanceGroup {
  categoryId: string
  categoryName: string
  rows: BalanceRow[]
  subtotal: BalanceRow
}

function newBalance(l: Pick<LineItem, 'categoryId' | 'categoryName' | 'subCategoryId' | 'subCategoryName'>): BalanceRow {
  return { ...pickNames(l), buyQty: 0, sellQty: 0, remainQty: 0, buyTotal: 0, sellTotal: 0, remainTotal: 0 }
}

const pickNames = (l: Pick<LineItem, 'categoryId' | 'categoryName' | 'subCategoryId' | 'subCategoryName'>) => ({
  categoryId: l.categoryId,
  categoryName: l.categoryName,
  subCategoryId: l.subCategoryId,
  subCategoryName: l.subCategoryName,
})

function addBalance(row: BalanceRow, l: LineItem) {
  if (l.type === 'buy') {
    row.buyQty += l.quantity
    row.buyTotal += l.total
  } else {
    row.sellQty += l.quantity
    row.sellTotal += l.total
  }
  row.remainQty = row.buyQty - row.sellQty
  row.remainTotal = row.buyTotal - row.sellTotal
}

export function summarizeBalance(lines: LineItem[]) {
  const subs = new Map<string, BalanceRow>()
  const cats = new Map<string, BalanceRow>()
  const grand = newBalance({ categoryId: '', categoryName: 'รวมทั้งหมด', subCategoryId: '', subCategoryName: '' })

  for (const l of lines) {
    if (!subs.has(l.subCategoryId)) subs.set(l.subCategoryId, newBalance(l))
    if (!cats.has(l.categoryId)) cats.set(l.categoryId, newBalance({ ...l, subCategoryId: '', subCategoryName: '' }))
    addBalance(subs.get(l.subCategoryId)!, l)
    addBalance(cats.get(l.categoryId)!, l)
    addBalance(grand, l)
  }

  const groups: BalanceGroup[] = [...cats.values()]
    .sort((a, b) => a.categoryId.localeCompare(b.categoryId))
    .map(cat => ({
      categoryId: cat.categoryId,
      categoryName: cat.categoryName,
      rows: [...subs.values()]
        .filter(s => s.categoryId === cat.categoryId)
        .sort((a, b) => a.subCategoryId.localeCompare(b.subCategoryId)),
      subtotal: cat,
    }))

  return { groups, grand }
}

// ---------------------------------------------------------------- รายออเดอร์
export interface OrderGradeDetail {
  quantity: number
  price: number
  total: number
}

export interface OrderDetail {
  orderId: string
  date: string // YYYY-MM-DD
  time: string // HH:mm
  quantity: number // จำนวนรวมของสินค้านี้ในออเดอร์ (กก.)
  total: number // ยอดรวมของสินค้านี้ในออเดอร์ (บาท)
  grades: Partial<Record<Grade, OrderGradeDetail>>
}

/** รวมแถวของสินค้าเดียวกันเป็นรายออเดอร์ เรียงตามวันที่/เวลา (เก่า → ใหม่) */
export function summarizeOrders(lines: LineItem[]): OrderDetail[] {
  const map = new Map<string, OrderDetail>()
  for (const l of lines) {
    let o = map.get(l.orderId)
    if (!o) {
      o = { orderId: l.orderId, date: l.orderFinishedDate, time: l.orderFinishedTime, quantity: 0, total: 0, grades: {} }
      map.set(l.orderId, o)
    }
    const g = (o.grades[l.grade] ??= { quantity: 0, price: l.price, total: 0 })
    g.quantity += l.quantity
    g.total += l.total
    o.quantity += l.quantity
    o.total += l.total
  }
  return [...map.values()].sort((a, b) =>
    a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || a.orderId.localeCompare(b.orderId))
}
