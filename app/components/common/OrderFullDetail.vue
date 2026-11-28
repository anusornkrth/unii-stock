<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <!-- แถบหัว: ย้อนกลับ + ข้อมูลออเดอร์ -->
    <div class="shrink-0 border-b px-5 py-4" :class="t.border">
      <button
        ref="backBtn"
        class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold ring-1 transition"
        :class="t.backBtn"
        @click="emit('back')"
      >
        <svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M12.7 4.3a1 1 0 0 1 0 1.4L8.4 10l4.3 4.3a1 1 0 0 1-1.4 1.4l-5-5a1 1 0 0 1 0-1.4l5-5a1 1 0 0 1 1.4 0Z" /></svg>
        กลับไปรายการออเดอร์
      </button>

      <div v-if="order" class="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div class="min-w-0">
          <p class="text-sm text-slate-500">สินค้าทั้งหมดในออเดอร์{{ word }}</p>
          <p class="mt-0.5 font-mono text-lg font-bold break-all sm:text-xl" :class="t.text">{{ order.orderId }}</p>
          <p class="text-sm text-slate-600">{{ fmtDate(order.orderFinishedDate) }} · {{ order.orderFinishedTime }} น.</p>
        </div>
        <dl class="flex flex-wrap gap-2">
          <div v-for="s in stats" :key="s.label" class="rounded-xl px-3.5 py-2 ring-1" :class="t.stat">
            <dt class="text-xs font-medium text-slate-500">{{ s.label }}</dt>
            <dd class="text-base font-bold tabular-nums" :class="t.text">{{ s.value }}</dd>
          </div>
        </dl>
      </div>

      <!-- ผู้เกี่ยวข้อง -->
      <ul v-if="parties.length" class="mt-3 flex flex-wrap gap-2 text-[13px]">
        <li v-for="p in parties" :key="p.key" class="rounded-lg bg-slate-50 px-2.5 py-1 ring-1 ring-slate-200">
          <span class="text-slate-500">{{ p.role }}:</span> <span class="font-medium text-slate-800">{{ p.name }}</span>
        </li>
      </ul>
      <p v-else-if="order" class="mt-3 text-[13px] text-slate-500">ผู้เกี่ยวข้อง: ไม่มีข้อมูลใน API</p>
    </div>

    <p v-if="!order" class="px-5 py-14 text-center text-slate-500">ไม่พบออเดอร์ {{ orderId }}</p>

    <!-- ตารางสินค้าในออเดอร์ -->
    <div v-else class="scrollbar-visible min-h-0 flex-1 overflow-auto overscroll-contain">
      <table class="w-full min-w-[860px] border-separate border-spacing-0 text-sm sm:text-[15px]">
        <thead class="sticky top-0 z-20 text-[13px]">
          <tr>
            <th :class="[th, t.head, 'w-12 pl-5']">#</th>
            <th :class="[th, t.head, 'sticky-col z-30']">สินค้า<span class="block font-normal opacity-80">Category / SubCategory</span></th>
            <th v-for="g in GRADES" :key="g" :class="[th, t.head]">
              เกรด <span class="ml-0.5 inline-grid size-5 place-items-center rounded-md" :class="t.gradeTag">{{ g }}</span>
              <span class="block font-normal opacity-80">กก. @ ราคา</span>
            </th>
            <th :class="[th, t.head]">จำนวนรวม<span class="block font-normal opacity-80">กก.</span></th>
            <th :class="[th, t.head, 'pr-5']">ยอดรวม<span class="block font-normal opacity-80">บาท</span></th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(it, i) in items"
            :key="it.subCategoryId"
            class="align-top"
            :class="it.subCategoryId === highlightSubId ? t.highlightRow : ''"
          >
            <td :class="[td, 'pl-5 text-slate-500']">{{ i + 1 }}</td>
            <td :class="[td, 'sticky-col z-10 min-w-56 max-w-72', it.subCategoryId === highlightSubId ? t.highlightCell : 'bg-white']">
              <p class="font-semibold text-slate-800">
                {{ it.subCategoryName }}
                <span
                  v-if="it.subCategoryId === highlightSubId"
                  class="ml-1 rounded-md px-1.5 py-0.5 align-middle text-[11px] font-bold text-white"
                  :class="t.gradeTag"
                >สินค้าที่เปิดดู</span>
              </p>
              <p class="mt-0.5 text-xs text-slate-500">
                <span class="font-mono">{{ it.subCategoryId }}</span> · {{ it.categoryName }}
              </p>
            </td>
            <td v-for="g in GRADES" :key="g" :class="[td, 'whitespace-nowrap tabular-nums']">
              <template v-if="it.grades[g]">
                <p class="font-semibold text-slate-800">{{ fmtNum(it.grades[g]!.quantity) }}</p>
                <p class="text-xs text-slate-500">@ {{ fmtBaht(it.grades[g]!.price) }}</p>
              </template>
              <span v-else class="text-slate-300">–</span>
            </td>
            <td :class="[td, 'font-semibold whitespace-nowrap text-slate-800 tabular-nums']">{{ fmtNum(it.quantity) }}</td>
            <td :class="[td, t.text, 'pr-5 font-bold whitespace-nowrap tabular-nums']">{{ fmtBaht(it.total) }}</td>
          </tr>
        </tbody>

        <tfoot class="sticky bottom-0 z-20 font-bold">
          <tr>
            <td :class="[tf, t.foot, 'pl-5']" />
            <td :class="[tf, t.foot, 'sticky-col z-30']">รวมทั้งออเดอร์ ({{ items.length }} สินค้า)</td>
            <td v-for="g in GRADES" :key="g" :class="[tf, t.foot, 'tabular-nums']">{{ footGrades[g] ? fmtNum(footGrades[g]) : '–' }}</td>
            <td :class="[tf, t.foot, 'tabular-nums']">{{ fmtNum(totalQty) }}</td>
            <td :class="[tf, t.foot, 'pr-5 tabular-nums']">{{ fmtBaht(totalBaht) }}</td>
          </tr>
        </tfoot>
      </table>
    </div>

    <p class="shrink-0 border-t px-5 py-3 text-[13px] text-slate-500" :class="t.border">
      แสดงทุกสินค้าในออเดอร์ตามข้อมูลจาก API (ไม่ใช้ตัวกรองจากหน้าหลัก) · ไม่แสดงเกรดที่จำนวนเป็น 0 · กด Esc เพื่อย้อนกลับ
    </p>
  </div>
</template>

<script setup lang="ts">
import type { Grade } from '~/types/api'
import { GRADES } from '~/utils/summary'
import type { OrderGradeDetail } from '~/utils/summary'

const props = defineProps<{
  type: 'buy' | 'sell'
  orderId: string
  highlightSubId?: string // สินค้าที่เปิดมาจากหน้าต่างก่อนหน้า
}>()
const emit = defineEmits<{ back: [] }>()

const stock = useStock()
const backBtn = ref<HTMLButtonElement>()
onMounted(() => backBtn.value?.focus())

const word = computed(() => (props.type === 'buy' ? 'ซื้อ' : 'ขาย'))
const order = computed(() => stock.getOrder(props.type, props.orderId))

interface OrderItem {
  subCategoryId: string
  subCategoryName: string
  categoryName: string
  quantity: number
  total: number
  grades: Partial<Record<Grade, OrderGradeDetail>>
}

// สินค้าทุกตัวในออเดอร์ (ข้อมูลดิบจาก API, ข้ามเกรด/สินค้าที่จำนวนเป็น 0)
const items = computed<OrderItem[]>(() => {
  const o = order.value
  if (!o) return []
  return o.requestList
    .map((r) => {
      const it: OrderItem = {
        subCategoryId: r.subCategoryID,
        subCategoryName: stock.subCategoryMap.get(r.subCategoryID) ?? `(ไม่พบ ${r.subCategoryID})`,
        categoryName: stock.categoryMap.get(r.categoryID)?.categoryName ?? r.categoryID,
        quantity: 0,
        total: 0,
        grades: {},
      }
      for (const g of r.requestList) {
        const quantity = Number(g.quantity)
        if (!quantity) continue
        it.grades[g.grade] = { quantity, price: g.price, total: g.total }
        it.quantity += quantity
        it.total += g.total
      }
      return it
    })
    .filter(it => it.quantity > 0)
})

const totalQty = computed(() => items.value.reduce((n, it) => n + it.quantity, 0))
const totalBaht = computed(() => items.value.reduce((n, it) => n + it.total, 0))
const footGrades = computed(() => {
  const r = Object.fromEntries(GRADES.map(g => [g, 0])) as Record<Grade, number>
  for (const it of items.value) for (const g of GRADES) r[g] += it.grades[g]?.quantity ?? 0
  return r
})

const stats = computed(() => [
  { label: 'จำนวนสินค้า', value: `${items.value.length} รายการ` },
  { label: 'จำนวนรวม', value: `${fmtNum(totalQty.value)} กก.` },
  { label: 'ยอดรวมทั้งออเดอร์', value: fmtBaht(totalBaht.value) },
])

const parties = computed(() => {
  const tp = order.value?.transactionParties
  if (!tp) return []
  return Object.entries(tp)
    .filter(([, p]) => p?.name)
    .map(([key, p]) => ({ key, role: p.roleName || key, name: p.name }))
})

const fmtDate = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('th-TH-u-ca-gregory', { day: 'numeric', month: 'short', year: 'numeric' })

// สีตามฝั่ง (เขียนชื่อ class เต็มเพื่อให้ Tailwind สร้าง CSS ได้)
const t = computed(() => props.type === 'buy'
  ? {
      border: 'border-primary-100',
      backBtn: 'bg-primary-50 text-primary-800 ring-primary-200 hover:bg-primary hover:text-white',
      text: 'text-primary-800',
      stat: 'bg-primary-50 ring-primary-100',
      head: 'bg-primary-50 text-primary-800 border-primary-200',
      gradeTag: 'bg-primary text-white',
      foot: 'bg-primary text-white border-primary-700',
      highlightRow: 'bg-primary-50',
      highlightCell: 'bg-primary-50',
    }
  : {
      border: 'border-secondary-100',
      backBtn: 'bg-secondary-50 text-secondary-800 ring-secondary-200 hover:bg-secondary hover:text-white',
      text: 'text-secondary-800',
      stat: 'bg-secondary-50 ring-secondary-100',
      head: 'bg-secondary-50 text-secondary-800 border-secondary-200',
      gradeTag: 'bg-secondary text-white',
      foot: 'bg-secondary text-white border-secondary-700',
      highlightRow: 'bg-secondary-50',
      highlightCell: 'bg-secondary-50',
    })

const th = 'px-3 py-2.5 font-semibold border-b whitespace-nowrap text-left align-bottom'
const td = 'px-3 py-3 border-b border-slate-100'
const tf = 'px-3 py-3.5 border-t-2'
</script>
