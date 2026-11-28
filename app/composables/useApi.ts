import { getBaseApi } from '~/config/api'
import type { ProductResponse, TransactionResponse } from '~/types/api'

// รวม path ของ API ทั้งหมดไว้ที่เดียว
export const API_PATHS = {
  transactions: '/Stock/query-transaction-demo',
  products: '/category/query-product-demo',
} as const

export function useApi() {
  const baseURL = getBaseApi()

  const getTransactions = () => $fetch<TransactionResponse>(API_PATHS.transactions, { baseURL })
  const getProducts = () => $fetch<ProductResponse>(API_PATHS.products, { baseURL })

  return { getTransactions, getProducts }
}
