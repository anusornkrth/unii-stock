<template>
  <div class="rounded-2xl bg-white ring-1 ring-slate-200/70 overflow-hidden">
    <div class="flex flex-wrap items-center gap-3 border-b border-gray-100 p-4">
      <h2 class="mr-auto font-semibold text-gray-800">Line items (ข้อมูลที่ flatten แล้ว)</h2>
      <select v-model="type" class="rounded-lg border border-gray-200 px-3 py-1.5 text-sm">
        <option value="all">ทั้งหมด</option>
        <option value="buy">ซื้อ</option>
        <option value="sell">ขาย</option>
      </select>
      <input
        v-model="keyword"
        placeholder="ค้นหาเลขออเดอร์ / สินค้า (contains)"
        class="w-full sm:w-64 rounded-lg border border-gray-200 px-3 py-1.5 text-sm"
      >
      <span class="text-sm text-gray-500">{{ filtered.length }} แถว</span>
    </div>

    <CommonScrollTable>
      <table class="w-full min-w-[900px] text-sm">
        <thead class="sticky top-0 z-10 bg-gray-50 text-left text-xs text-gray-500">
          <tr>
            <th class="px-3 py-2">ประเภท</th>
            <th class="px-3 py-2">เลขออเดอร์</th>
            <th class="px-3 py-2">วันที่</th>
            <th class="px-3 py-2">Category</th>
            <th class="px-3 py-2">SubCategory</th>
            <th class="px-3 py-2">เกรด</th>
            <th class="px-3 py-2 text-left">ราคา</th>
            <th class="px-3 py-2 text-left">จำนวน (กก.)</th>
            <th class="px-3 py-2 text-left">total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(r, i) in filtered.slice(0, limit)" :key="i" class="border-t border-gray-50 hover:bg-gray-50">
            <td class="px-3 py-2">
              <span
                class="rounded-full px-2 py-0.5 text-xs text-white"
                :class="r.type === 'buy' ? 'bg-primary' : 'bg-secondary'"
              >{{ r.type === 'buy' ? 'ซื้อ' : 'ขาย' }}</span>
            </td>
            <td class="px-3 py-2 font-mono text-xs">{{ r.orderId }}</td>
            <td class="whitespace-nowrap px-3 py-2">{{ r.orderFinishedDate }}</td>
            <td class="px-3 py-2">{{ r.categoryName }}</td>
            <td class="px-3 py-2">{{ r.subCategoryName }}</td>
            <td class="px-3 py-2">{{ r.grade }}</td>
            <td class="px-3 py-2 text-left">{{ fmtBaht(r.price) }}</td>
            <td class="px-3 py-2 text-left">{{ nf.format(r.quantity) }}</td>
            <td class="px-3 py-2 text-left" :class="{ 'text-amber-600 font-medium': isMismatch(r) }" :title="isMismatch(r) ? `price × quantity = ${fmtBaht(r.price * r.quantity)}` : ''">
              {{ fmtBaht(r.total) }}
            </td>
          </tr>
        </tbody>
      </table>
    </CommonScrollTable>

    <div v-if="filtered.length > limit" class="p-4 text-center">
      <button class="rounded-lg bg-primary px-4 py-2 text-sm text-white hover:opacity-90" @click="limit += 50">
        แสดงเพิ่ม ({{ filtered.length - limit }} แถวที่เหลือ)
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { LineItem } from '~/types/api'

const props = defineProps<{ rows: LineItem[] }>()

const type = ref<'all' | 'buy' | 'sell'>('all')
const keyword = ref('')
const limit = ref(50)

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return props.rows.filter(r =>
    (type.value === 'all' || r.type === type.value)
    && (!kw || r.orderId.toLowerCase().includes(kw) || r.subCategoryName.toLowerCase().includes(kw)),
  )
})

const nf = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 2 })
const isMismatch = (r: LineItem) => Math.abs(r.price * r.quantity - r.total) > 0.01
</script>
