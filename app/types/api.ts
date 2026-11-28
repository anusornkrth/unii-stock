// ---------- Transaction API (/Stock/query-transaction-demo) ----------
export type Grade = 'A' | 'B' | 'C' | 'D'

export interface GradeItem {
  grade: Grade
  price: number
  quantity: string // API ส่งมาเป็น string เช่น "25", "12.5"
  total: number
  stability?: number
}

export interface RequestItem {
  categoryID: string
  subCategoryID: string
  requestList: GradeItem[]
}

export interface TransactionParty {
  roleName: string
  name: string
  id: string
}

export interface Order {
  orderId: string
  requestList: RequestItem[]
  transactionParties: Record<string, TransactionParty> | null
  orderFinishedDate: string // YYYY-MM-DD
  orderFinishedTime: string // HH:mm
}

export interface TransactionResponse {
  buyTransaction: Order[]
  sellTransaction: Order[]
}

// ---------- Product API (/category/query-product-demo) ----------
export interface SubCategory {
  subCategoryId: string
  subCategoryName: string
}

export interface Category {
  categoryId: string
  categoryName: string
  subcategory: SubCategory[]
}

export interface ProductResponse {
  StatusCode: number
  success: boolean
  productList: Category[]
}

// ---------- ข้อมูลที่แปลงแล้ว (1 แถว = 1 เกรดใน 1 สินค้าใน 1 ออเดอร์) ----------
export type TxType = 'buy' | 'sell'

export interface LineItem {
  type: TxType
  orderId: string
  orderFinishedDate: string
  orderFinishedTime: string
  categoryId: string
  categoryName: string
  subCategoryId: string
  subCategoryName: string
  grade: Grade
  price: number
  quantity: number
  total: number
}
