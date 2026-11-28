<template>
  <div class="space-y-6">
    <CommonPageHeader accent="slate" title="API Debug" description="ตรวจสอบการเชื่อมต่อ API และข้อมูลที่ได้รับ" />
      <!-- สถานะการเชื่อมต่อ -->
      <section class="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
        <div class="flex flex-wrap items-center gap-3">
          <span
            class="rounded-full px-3 py-1 text-sm font-medium"
            :class="stock.loading ? 'bg-gray-100 text-gray-600' : stock.error ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'"
          >
            {{ stock.loading ? 'กำลังโหลด...' : stock.error ? 'เชื่อมต่อไม่สำเร็จ' : 'เชื่อมต่อสำเร็จ' }}
          </span>
          <span class="text-sm text-gray-500">ใช้เวลา {{ stock.durationMs ?? '-' }} ms</span>
          <span class="text-sm text-gray-500">โหลดเมื่อ {{ stock.fetchedAt ? new Date(stock.fetchedAt).toLocaleString('th-TH') : '-' }}</span>
          <button
            class="ml-auto rounded-lg bg-primary px-4 py-2 text-sm text-white hover:opacity-90 disabled:opacity-50"
            :disabled="stock.loading"
            @click="stock.fetchAll()"
          >
            โหลดใหม่
          </button>
        </div>
        <p v-if="stock.error" class="mt-3 rounded-lg bg-red-50 p-3 font-mono text-sm text-red-700">{{ stock.error }}</p>
        <ul class="mt-3 space-y-1 font-mono text-xs text-gray-600">
          <li>BASE_API: {{ baseApi }}</li>
          <li>GET {{ API_PATHS.transactions }}</li>
          <li>GET {{ API_PATHS.products }}</li>
        </ul>
      </section>

      <!-- ตัวเลขภาพรวม -->
      <section class="grid grid-cols-2 gap-4 md:grid-cols-4">
        <DebugStatCard label="ออเดอร์ซื้อ" :value="stock.buyOrders.length" />
        <DebugStatCard label="ออเดอร์ขาย" :value="stock.sellOrders.length" tone="secondary" />
        <DebugStatCard label="Category / SubCategory" :value="`${stock.categories.length} / ${subCategoryCount}`" />
        <DebugStatCard label="ช่วงวันที่ของออเดอร์" :value="dateRange" hint="orderFinishedDate" />
        <DebugStatCard label="จำนวนซื้อรวม (กก.)" :value="nf.format(totals.buyQty)" :hint="`ยอดซื้อ ${fmtBaht(totals.buyTotal)}`" />
        <DebugStatCard label="จำนวนขายรวม (กก.)" :value="nf.format(totals.sellQty)" :hint="`ยอดขาย ${fmtBaht(totals.sellTotal)}`" tone="secondary" />
        <DebugStatCard label="คงเหลือ (กก.)" :value="nf.format(totals.buyQty - totals.sellQty)" :hint="`เงินคงเหลือ ${fmtBaht(totals.buyTotal - totals.sellTotal)}`" />
        <DebugStatCard
          label="ข้อควรระวังในข้อมูล"
          :value="mismatchCount"
          :hint="`แถวที่ total ≠ price × quantity · ไม่พบ subCategory ${unknownIds} แถว`"
          tone="warn"
        />
      </section>

      <DebugLineTable :rows="stock.lineItems" />

      <section class="space-y-3">
        <DebugRawJson title="Raw: productList (category)" :data="stock.categories" />
        <DebugRawJson title="Raw: buyTransaction[0]" :data="stock.buyOrders[0]" />
        <DebugRawJson title="Raw: sellTransaction[0]" :data="stock.sellOrders[0]" />
      </section>
  </div>
</template>

<script setup lang="ts">
import { API_PATHS } from '~/composables/useApi'
import { getBaseApi } from '~/config/api'

const stock = useStock()
useHead({ title: "API Debug · Unii Stock Summary" })

// ยิง API ทุกครั้งที่เข้าหน้านี้ (client-side)
onMounted(() => stock.fetchAll())

const baseApi = getBaseApi()
const nf = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 2 })

const subCategoryCount = computed(() => stock.categories.reduce((n, c) => n + c.subcategory.length, 0))

const dateRange = computed(() => {
  const dates = [...stock.buyOrders, ...stock.sellOrders].map(o => o.orderFinishedDate).sort()
  return dates.length ? `${dates[0]} → ${dates.at(-1)}` : '-'
})

const sum = (type: 'buy' | 'sell', key: 'quantity' | 'total') =>
  stock.lineItems.filter(r => r.type === type).reduce((s, r) => s + r[key], 0)

const totals = computed(() => ({
  buyQty: sum('buy', 'quantity'),
  sellQty: sum('sell', 'quantity'),
  buyTotal: sum('buy', 'total'),
  sellTotal: sum('sell', 'total'),
}))

const unknownIds = computed(() => stock.lineItems.filter(r => r.subCategoryName.startsWith('(ไม่พบ')).length)
const mismatchCount = computed(() => stock.lineItems.filter(r => Math.abs(r.price * r.quantity - r.total) > 0.01).length)
</script>
