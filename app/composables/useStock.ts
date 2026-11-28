import type { Category, LineItem, Order, TransactionResponse, TxType } from '~/types/api'

// ป้องกันยิง API ซ้อน: ถ้ากำลังโหลดอยู่ให้ใช้ request เดิม
// (fetchAll ถูกเรียกฝั่ง client เท่านั้น ผ่าน onMounted / ปุ่ม จึงเก็บไว้ระดับ module ได้)
let pending: Promise<void> | null = null

/**
 * ข้อมูลจาก API (ออเดอร์ + ชนิดสินค้า)
 * ใช้ useState ของ Nuxt เพื่อแชร์ข้อมูลชุดเดียวกันทุกหน้า/ทุก component
 */
export function useStock() {
  const transactions = useState<TransactionResponse | null>('stock:transactions', () => null)
  const categories = useState<Category[]>('stock:categories', () => [])
  const loading = useState('stock:loading', () => false)
  const error = useState<string | null>('stock:error', () => null)
  const fetchedAt = useState<string | null>('stock:fetchedAt', () => null)
  const durationMs = useState<number | null>('stock:durationMs', () => null)

  // ข้อมูลโหลดเสร็จอย่างน้อย 1 ครั้งแล้ว
  const loaded = computed(() => fetchedAt.value !== null)

  function fetchAll() {
    if (pending) return pending
    pending = (async () => {
      loading.value = true
      error.value = null
      const start = Date.now()
      try {
        // อยู่ใน try: ถ้าตั้งค่า API URL ไม่ครบ จะแสดงแถบ error แทนหน้า 500
        const { getTransactions, getProducts } = useApi()
        const [t, p] = await Promise.all([getTransactions(), getProducts()])
        transactions.value = t
        categories.value = p.productList ?? []
        fetchedAt.value = new Date().toISOString()
      } catch (e) {
        error.value = e instanceof Error ? e.message : String(e)
      } finally {
        durationMs.value = Date.now() - start
        loading.value = false
        pending = null
      }
    })()
    return pending
  }

  // lookup ชื่อ category / subCategory จาก id
  const categoryMap = computed(() => new Map(categories.value.map(c => [c.categoryId, c])))
  const subCategoryMap = computed(() => {
    const map = new Map<string, string>()
    for (const c of categories.value)
      for (const s of c.subcategory) map.set(s.subCategoryId, s.subCategoryName)
    return map
  })

  function flatten(orders: Order[], type: TxType): LineItem[] {
    const rows: LineItem[] = []
    for (const o of orders) {
      for (const r of o.requestList) {
        for (const g of r.requestList) {
          const quantity = Number(g.quantity)
          if (!quantity) continue // ข้ามเกรดที่ไม่มีจำนวน
          rows.push({
            type,
            orderId: o.orderId,
            orderFinishedDate: o.orderFinishedDate,
            orderFinishedTime: o.orderFinishedTime,
            categoryId: r.categoryID,
            categoryName: categoryMap.value.get(r.categoryID)?.categoryName ?? `(ไม่พบ ${r.categoryID})`,
            subCategoryId: r.subCategoryID,
            subCategoryName: subCategoryMap.value.get(r.subCategoryID) ?? `(ไม่พบ ${r.subCategoryID})`,
            grade: g.grade,
            price: g.price,
            quantity,
            total: g.total,
          })
        }
      }
    }
    return rows
  }

  const buyOrders = computed(() => transactions.value?.buyTransaction ?? [])
  const sellOrders = computed(() => transactions.value?.sellTransaction ?? [])
  const lineItems = computed(() => [...flatten(buyOrders.value, 'buy'), ...flatten(sellOrders.value, 'sell')])

  // หาออเดอร์ต้นฉบับจาก orderId (ใช้ดูรายละเอียด เช่น ผู้เกี่ยวข้อง)
  const orderMap = computed(() => new Map<string, Order>([
    ...buyOrders.value.map(o => [`buy:${o.orderId}`, o] as const),
    ...sellOrders.value.map(o => [`sell:${o.orderId}`, o] as const),
  ]))
  const getOrder = (type: TxType, orderId: string) => orderMap.value.get(`${type}:${orderId}`)

  // reactive(): ใช้ใน template ได้ตรงๆ เช่น stock.loaded, stock.categories
  return reactive({
    transactions, categories, loading, loaded, error, fetchedAt, durationMs,
    categoryMap, subCategoryMap, buyOrders, sellOrders, lineItems, getOrder, fetchAll,
  })
}
