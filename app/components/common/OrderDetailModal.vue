<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
    >
      <!-- ฉากหลัง: กดเพื่อปิด -->
      <div class="absolute inset-0 bg-primary-900/55 backdrop-blur-sm" @click="emit('close')" />

      <div class="relative flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl">
        <!-- หัว: ชื่อสินค้า + ตัวเลขสรุป -->
        <header class="relative shrink-0 overflow-hidden bg-gradient-to-br p-5 text-white sm:p-6" :class="t.header">
          <span class="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-white/10 blur-2xl" />
          <div class="relative flex items-start gap-4">
            <div class="min-w-0 flex-1">
              <p class="flex flex-wrap items-center gap-2 text-sm text-white/90">
                <span class="rounded-md bg-white px-2 py-0.5 text-xs font-bold" :class="t.badge">ออเดอร์ที่{{ word }}</span>
                <span class="font-mono">{{ row.categoryId }}</span> {{ row.categoryName }}
              </p>
              <h2 :id="titleId" class="mt-2 text-xl leading-snug font-bold sm:text-2xl">
                {{ row.subCategoryName }}
                <span class="ml-1 font-mono text-base font-normal text-white/80">{{ row.subCategoryId }}</span>
              </h2>
            </div>
            <button
              ref="closeBtn"
              class="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/30 transition hover:bg-white"
              :class="t.closeHover"
              aria-label="ปิดหน้าต่าง"
              @click="emit('close')"
            >
              <svg class="size-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5.3 5.3a1 1 0 0 1 1.4 0L10 8.6l3.3-3.3a1 1 0 1 1 1.4 1.4L11.4 10l3.3 3.3a1 1 0 0 1-1.4 1.4L10 11.4l-3.3 3.3a1 1 0 0 1-1.4-1.4L8.6 10 5.3 6.7a1 1 0 0 1 0-1.4Z" /></svg>
            </button>
          </div>

          <dl v-if="!viewing" class="relative mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            <div v-for="s in stats" :key="s.label" class="rounded-xl bg-white/12 px-3.5 py-2.5 ring-1 ring-white/20">
              <dt class="text-xs font-medium text-white/85">{{ s.label }}</dt>
              <dd class="mt-0.5 text-base font-bold tabular-nums sm:text-lg">{{ s.value }}</dd>
            </div>
          </dl>
        </header>

        <!-- มุมมองสินค้าทั้งหมดในออเดอร์ (เปิดเมื่อกดเลขออเดอร์) -->
        <CommonOrderFullDetail
          v-if="viewing"
          :type="type"
          :order-id="viewing"
          :highlight-sub-id="row.subCategoryId"
          @back="viewing = null"
        />

        <!-- รายการออเดอร์ (ใช้ v-show เพื่อคงตำแหน่ง scroll และคำค้นไว้ตอนกดย้อนกลับ) -->
        <div v-show="!viewing" class="flex min-h-0 flex-1 flex-col">
        <!-- ค้นหาในหน้าต่าง -->
        <div class="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b px-5 py-3" :class="t.border">
          <input
            v-model="q"
            type="search"
            placeholder="ค้นหาเลขออเดอร์ในรายการนี้"
            class="h-10 w-full rounded-xl border bg-slate-50 px-3 text-sm focus:bg-white focus:outline-none focus:ring-4 sm:w-72"
            :class="t.input"
            aria-label="ค้นหาเลขออเดอร์"
          >
          <p class="text-sm text-slate-600">
            แสดง <b>{{ shown.length }}</b> จาก <b>{{ orders.length }}</b> ออเดอร์
          </p>
          <p v-if="filter.activeCount" class="text-sm font-medium" :class="t.text">
            ใช้ตัวกรองจากหน้าหลักอยู่ {{ filter.activeCount }} เงื่อนไข
          </p>
          <p class="text-sm text-slate-500 sm:ml-auto">กดเลขออเดอร์เพื่อดูสินค้าทั้งหมดในออเดอร์</p>
        </div>

        <!-- ตารางรายออเดอร์ -->
        <div class="scrollbar-visible min-h-0 flex-1 overflow-auto overscroll-contain">
          <table class="w-full min-w-[920px] border-separate border-spacing-0 text-sm sm:text-[15px]">
            <thead class="sticky top-0 z-20 text-[13px]">
              <tr>
                <th :class="[th, t.head, 'sticky-col z-30 w-12 pl-5 text-left']">#</th>
                <th :class="[th, t.head, 'text-left']">เลขออเดอร์</th>
                <th :class="[th, t.head, 'text-left']">วันที่ · เวลา</th>
                <th v-for="g in filter.visibleGrades" :key="g" :class="[th, t.head, 'text-left']">
                  เกรด <span class="ml-0.5 inline-grid size-5 place-items-center rounded-md" :class="t.gradeTag">{{ g }}</span>
                  <span class="block font-normal opacity-80">กก. @ ราคา</span>
                </th>
                <th :class="[th, t.head, 'text-left']">จำนวนรวม<span class="block font-normal opacity-80">กก.</span></th>
                <th :class="[th, t.head, 'text-left']">ยอดรวม<span class="block font-normal opacity-80">บาท</span></th>
                <th :class="[th, t.head, 'pr-5 text-left']">ผู้เกี่ยวข้อง</th>
              </tr>
            </thead>

            <tbody>
              <tr v-if="!shown.length">
                <td :colspan="6 + filter.visibleGrades.length" class="px-5 py-14 text-center text-slate-500">ไม่พบออเดอร์</td>
              </tr>
              <tr v-for="(o, i) in shown" :key="o.orderId" class="group align-top">
                <td :class="[td, 'sticky-col z-10 bg-white pl-5 text-slate-500', t.hover]">{{ i + 1 }}</td>
                <td :class="[td, t.hover]">
                  <button
                    class="rounded-md px-1.5 py-0.5 text-left font-mono text-[13px] ring-1 underline-offset-2 transition hover:underline"
                    :class="t.idTag"
                    title="ดูสินค้าทั้งหมดในออเดอร์นี้"
                    @click="viewing = o.orderId"
                  >
                    {{ o.orderId }}
                  </button>
                </td>
                <td :class="[td, t.hover, 'whitespace-nowrap']">
                  <p class="font-medium text-slate-800">{{ fmtDate(o.date) }}</p>
                  <p class="text-xs text-slate-500">{{ o.time }} น.</p>
                </td>
                <td v-for="g in filter.visibleGrades" :key="g" :class="[td, t.hover, 'text-left whitespace-nowrap tabular-nums']">
                  <template v-if="o.grades[g]">
                    <p class="font-semibold text-slate-800">{{ fmtNum(o.grades[g]!.quantity) }}</p>
                    <p class="text-xs text-slate-500">@ {{ fmtBaht(o.grades[g]!.price) }}</p>
                  </template>
                  <span v-else class="text-slate-300">–</span>
                </td>
                <td :class="[td, t.hover, 'text-left font-semibold whitespace-nowrap text-slate-800 tabular-nums']">{{ fmtNum(o.quantity) }}</td>
                <td :class="[td, t.hover, t.text, 'text-left font-bold whitespace-nowrap tabular-nums']">{{ fmtBaht(o.total) }}</td>
                <td :class="[td, t.hover, 'pr-5']">
                  <ul v-if="parties(o.orderId).length" class="min-w-56 space-y-0.5 text-[13px]">
                    <li v-for="p in parties(o.orderId)" :key="p.key">
                      <span class="text-slate-500">{{ p.role }}:</span> <span class="text-slate-800">{{ p.name }}</span>
                    </li>
                  </ul>
                  <span v-else class="text-[13px] text-slate-400">ไม่มีข้อมูลใน API</span>
                </td>
              </tr>
            </tbody>

            <tfoot v-if="shown.length" class="sticky bottom-0 z-20 font-bold">
              <tr>
                <td :class="[tf, t.foot, 'sticky-col z-30 pl-5']" colspan="3">รวม {{ shown.length }} ออเดอร์</td>
                <td v-for="g in filter.visibleGrades" :key="g" :class="[tf, t.foot, 'text-left tabular-nums']">{{ fmtNum(footGrades[g]) }}</td>
                <td :class="[tf, t.foot, 'text-left tabular-nums']">{{ fmtNum(foot.quantity) }}</td>
                <td :class="[tf, t.foot, 'text-left tabular-nums']">{{ fmtBaht(foot.total) }}</td>
                <td :class="[tf, t.foot, 'pr-5']" />
              </tr>
            </tfoot>
          </table>
        </div>

        <p class="shrink-0 border-t px-5 py-3 text-[13px] text-slate-500" :class="t.border">
          แสดงเฉพาะยอดของ <b class="text-slate-700">{{ row.subCategoryName }}</b> ในแต่ละออเดอร์ (ไม่ใช่ยอดทั้งออเดอร์) · กด Esc หรือพื้นหลังเพื่อปิด
        </p>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import type { Grade, LineItem } from '~/types/api'
import { GRADES, summarizeOrders } from '~/utils/summary'
import type { TradeRow } from '~/utils/summary'

const props = defineProps<{
  type: 'buy' | 'sell'
  row: TradeRow
  lines: LineItem[] // แถวที่กรองแล้วของสินค้านี้เท่านั้น
}>()
const emit = defineEmits<{ close: [] }>()

const stock = useStock()
const filter = useFilters()
const titleId = useId()
const closeBtn = ref<HTMLButtonElement>()
const q = ref('')
// orderId ที่กำลังดูสินค้าทั้งหมด (null = แสดงรายการออเดอร์)
const viewing = ref<string | null>(null)

const word = computed(() => (props.type === 'buy' ? 'ซื้อ' : 'ขาย'))
const orders = computed(() => summarizeOrders(props.lines))
const shown = computed(() => {
  const kw = q.value.trim().toLowerCase()
  return kw ? orders.value.filter(o => o.orderId.toLowerCase().includes(kw)) : orders.value
})

// ---------- ตัวเลขสรุป ----------
const sum = (list: typeof orders.value, key: 'quantity' | 'total') => list.reduce((n, o) => n + o[key], 0)
const foot = computed(() => ({ quantity: sum(shown.value, 'quantity'), total: sum(shown.value, 'total') }))
const footGrades = computed(() => {
  const r = Object.fromEntries(GRADES.map(g => [g, 0])) as Record<Grade, number>
  for (const o of shown.value) for (const g of GRADES) r[g] += o.grades[g]?.quantity ?? 0
  return r
})

const fmtDate = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('th-TH-u-ca-gregory', { day: 'numeric', month: 'short', year: 'numeric' })

const stats = computed(() => {
  const list = orders.value
  return [
    { label: 'จำนวนออเดอร์', value: fmtNum(list.length) },
    { label: `จำนวน${word.value}รวม`, value: `${fmtNum(sum(list, 'quantity'))} กก.` },
    { label: `ยอดรวม${word.value}`, value: fmtBaht(sum(list, 'total')) },
    { label: 'ช่วงวันที่', value: list.length ? `${fmtDate(list[0]!.date)} – ${fmtDate(list.at(-1)!.date)}` : '–' },
  ]
})

// ผู้เกี่ยวข้องจาก transactionParties ของออเดอร์ต้นฉบับ (ฝั่งขายส่วนใหญ่เป็น null)
function parties(orderId: string) {
  const tp = stock.getOrder(props.type, orderId)?.transactionParties
  if (!tp) return []
  return Object.entries(tp)
    .filter(([, p]) => p?.name)
    .map(([key, p]) => ({ key, role: p.roleName || key, name: p.name }))
}

// ---------- ปิดด้วย Esc / ล็อก scroll ของหน้า / โฟกัสปุ่มปิด ----------
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  // ถ้ากำลังดูออเดอร์อยู่ ให้ Esc ย้อนกลับก่อน
  if (viewing.value) viewing.value = null
  else emit('close')
}
onMounted(() => {
  document.addEventListener('keydown', onKey)
  document.body.style.overflow = 'hidden'
  closeBtn.value?.focus()
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})

// ---------- สีตามฝั่ง (เขียนชื่อ class เต็มเพื่อให้ Tailwind สร้าง CSS ได้) ----------
const t = computed(() => props.type === 'buy'
  ? {
      header: 'from-primary to-primary-800',
      badge: 'text-primary',
      closeHover: 'hover:text-primary',
      border: 'border-primary-100',
      input: 'border-primary-100 focus:border-primary focus:ring-primary/10',
      text: 'text-primary-800',
      head: 'bg-primary-50 text-primary-800 border-primary-200',
      gradeTag: 'bg-primary text-white',
      idTag: 'bg-primary-50 text-primary-800 ring-primary-100 hover:bg-primary hover:text-white',
      hover: 'group-hover:bg-primary-50',
      foot: 'bg-primary text-white border-primary-700',
    }
  : {
      header: 'from-secondary to-secondary-800',
      badge: 'text-secondary',
      closeHover: 'hover:text-secondary',
      border: 'border-secondary-100',
      input: 'border-secondary-100 focus:border-secondary focus:ring-secondary/10',
      text: 'text-secondary-800',
      head: 'bg-secondary-50 text-secondary-800 border-secondary-200',
      gradeTag: 'bg-secondary text-white',
      idTag: 'bg-secondary-50 text-secondary-800 ring-secondary-100 hover:bg-secondary hover:text-white',
      hover: 'group-hover:bg-secondary-50',
      foot: 'bg-secondary text-white border-secondary-700',
    })

const th = 'px-3 py-2.5 font-semibold border-b whitespace-nowrap align-bottom'
const td = 'px-3 py-3 border-b border-slate-100'
const tf = 'px-3 py-3.5 border-t-2'
</script>
