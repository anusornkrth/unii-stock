<template>
  <div class="overflow-hidden rounded-2xl bg-white ring-1" :class="t.card">
    <!-- แถบควบคุม: นับจำนวน + ขยาย/ย่อทั้งหมด -->
    <div v-if="groups.length" class="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3" :class="t.toolbar">
      <p class="text-sm" :class="t.catText">
        <b class="font-bold">{{ groups.length }}</b> หมวดหมู่ ·
        <b class="font-bold">{{ subCount }}</b> หมวดหมู่ย่อย
        <span class="hidden text-slate-500 sm:inline">· กดที่หมวดหมู่เพื่อดูรายละเอียด</span>
      </p>
      <div class="ml-auto flex gap-2">
        <button :class="[toolBtn, t.toolBtn]" :disabled="allOpen" @click="expandAll">ขยายทั้งหมด</button>
        <button :class="[toolBtn, t.toolBtn]" :disabled="!open.size" @click="collapseAll">ย่อทั้งหมด</button>
      </div>
    </div>

    <CommonScrollTable>
      <table class="w-full min-w-[980px] border-separate border-spacing-0 text-sm sm:text-[15px]">
        <thead class="sticky top-0 z-20 text-[13px]">
          <tr>
            <th rowspan="2" :class="[th, t.head, firstCol, 'z-30 pl-4 text-left']">สินค้า<br><span class="font-normal opacity-80">Category / SubCategory</span></th>
            <th rowspan="2" :class="[th, t.head, 'text-left']">จำนวน{{ word }}รวม<br><span class="font-normal opacity-80">กก.</span></th>
            <th rowspan="2" :class="[th, t.head, 'text-left']">ราคา{{ word }}<br><span class="font-normal opacity-80">บาท/กก.</span></th>
            <th :colspan="grades.length" :class="[th, t.head, 'border-b-transparent pb-1 text-left']">จำนวน{{ word }}แยกตามเกรด <span class="font-normal opacity-80">(กก.)</span></th>
            <th rowspan="2" :class="[th, t.head, 'text-left']">เลขออเดอร์ที่{{ word }}</th>
            <th rowspan="2" :class="[th, t.head, 'pr-4 text-left']">ยอดรวม{{ word }}<br><span class="font-normal opacity-80">บาท</span></th>
          </tr>
          <tr>
            <th v-for="g in grades" :key="g" :class="[th, t.head, 'pt-1 text-left']">
              <span class="inline-grid size-5 place-items-center rounded-md" :class="t.gradeTag">{{ g }}</span>
            </th>
          </tr>
        </thead>

        <tbody v-if="!groups.length">
          <tr>
            <td :colspan="colCount" class="px-4 py-16 text-center">
              <p class="font-semibold" :class="t.catText">ไม่พบข้อมูลตามตัวกรอง</p>
              <p class="mt-1 text-xs text-slate-500">ลองปรับหรือล้างตัวกรองด้านบน</p>
            </td>
          </tr>
        </tbody>

        <tbody v-for="g in groups" :key="g.categoryId">
          <!-- หัว Category + ยอดรวมของ Category (กดเพื่อเปิด/ปิด SubCategory) -->
          <tr class="cursor-pointer font-semibold select-none" :class="t.catText" @click="toggle(g.categoryId)">
            <td :class="[firstCol, t.cat, 'z-10 border-b py-3 pr-3 pl-3']">
              <button
                class="flex w-full items-center gap-2 text-left"
                :aria-expanded="open.has(g.categoryId)"
                @click.stop="toggle(g.categoryId)"
              >
                <span
                  class="grid size-6 shrink-0 place-items-center rounded-md transition-transform duration-200"
                  :class="[t.chevron, open.has(g.categoryId) ? 'rotate-90' : '']"
                  aria-hidden="true"
                >
                  <svg class="size-4" viewBox="0 0 20 20" fill="currentColor"><path d="M7.3 15.7a1 1 0 0 1 0-1.4l4.3-4.3-4.3-4.3a1 1 0 0 1 1.4-1.4l5 5a1 1 0 0 1 0 1.4l-5 5a1 1 0 0 1-1.4 0Z" /></svg>
                </span>
                <span class="min-w-0">
                  <span class="flex flex-wrap items-center gap-x-1.5">
                    <span class="rounded-md bg-white px-1.5 py-0.5 font-mono text-xs ring-1" :class="t.catTag">{{ g.categoryId }}</span>
                    <span class="font-bold">{{ g.categoryName }}</span>
                  </span>
                  <span class="mt-0.5 block text-xs font-medium opacity-80">{{ g.rows.length }} หมวดหมู่ย่อย</span>
                </span>
              </button>
            </td>
            <td :class="[num, t.cat, 'border-b py-3']">{{ fmtNum(g.subtotal.quantity) }}</td>
            <td :class="[num, t.cat, 'border-b py-3']">{{ fmtPriceRange(g.subtotal.priceMin, g.subtotal.priceMax) }}</td>
            <td v-for="gr in grades" :key="gr" :class="[num, t.cat, 'border-b py-3']">
              {{ g.subtotal.grades[gr] ? fmtNum(g.subtotal.grades[gr]) : '–' }}
            </td>
            <td :class="[t.cat, 'border-b px-3 py-3 text-xs font-medium opacity-80']">{{ g.subtotal.orderIds.length }} ออเดอร์</td>
            <td :class="[num, t.cat, 'border-b py-3 pr-4 font-bold']">{{ fmtBaht(g.subtotal.total) }}</td>
          </tr>

          <!-- ราย SubCategory (แสดงเมื่อเปิด Category) -->
          <tr
            v-for="r in (open.has(g.categoryId) ? g.rows : [])"
            :key="r.subCategoryId"
            class="group align-top"
          >
            <td :class="[firstCol, t.row, t.hover, 'z-10 border-b bg-white py-3 pr-3 pl-6 sm:pl-12']">
              <p class="flex gap-2 leading-snug text-slate-800">
                <span class="mt-2 size-1.5 shrink-0 rounded-full" :class="t.dot" aria-hidden="true" />
                {{ r.subCategoryName }}
              </p>
              <p class="mt-0.5 pl-3.5 font-mono text-xs text-slate-500">{{ r.subCategoryId }}</p>
            </td>
            <td :class="[num, t.row, t.hover, 'border-b py-3 font-semibold text-slate-800']">{{ fmtNum(r.quantity) }}</td>
            <td :class="[num, t.row, t.hover, 'border-b py-3 text-slate-600']">{{ fmtPriceRange(r.priceMin, r.priceMax) }}</td>
            <td
              v-for="gr in grades"
              :key="gr"
              :class="[num, t.row, t.hover, 'border-b py-3', r.grades[gr] ? 'text-slate-700' : 'text-slate-300']"
            >
              {{ r.grades[gr] ? fmtNum(r.grades[gr]) : '–' }}
            </td>
            <td :class="[t.row, t.hover, 'border-b px-3 py-3']"><CommonOrderIdList :ids="r.orderIds" :accent="type === 'buy' ? 'primary' : 'secondary'" @open="detail = r" /></td>
            <td :class="[num, t.row, t.hover, t.catText, 'border-b py-3 pr-4 font-bold']">{{ fmtBaht(r.total) }}</td>
          </tr>
        </tbody>

        <tfoot v-if="groups.length" class="sticky bottom-0 z-20 font-bold">
          <tr>
            <td :class="[firstCol, t.foot, 'z-30 border-t-2 py-3.5 pr-3 pl-4']">รวมทั้งหมด</td>
            <td :class="[num, t.foot, 'border-t-2 py-3.5']">{{ fmtNum(grand.quantity) }}</td>
            <td :class="[num, t.foot, 'border-t-2 py-3.5']">{{ fmtPriceRange(grand.priceMin, grand.priceMax) }}</td>
            <td v-for="gr in grades" :key="gr" :class="[num, t.foot, 'border-t-2 py-3.5']">{{ fmtNum(grand.grades[gr]) }}</td>
            <td :class="[t.foot, 'border-t-2 px-3 py-3.5 text-xs font-medium']">{{ grand.orderIds.length }} ออเดอร์</td>
            <td :class="[num, t.foot, 'border-t-2 py-3.5 pr-4 text-base']">{{ fmtBaht(grand.total) }}</td>
          </tr>
        </tfoot>
      </table>
    </CommonScrollTable>

    <!-- หน้าต่างรายละเอียดรายออเดอร์ -->
    <CommonOrderDetailModal v-if="detail" :type="type" :row="detail" :lines="detailLines" @close="detail = null" />
    <p class="border-t px-4 py-3 text-[13px] leading-relaxed" :class="t.note">
      <b class="font-semibold">เลขออเดอร์</b> orderId ไม่ซ้ำ เรียงตามวันที่ (เก่า → ใหม่) ·
      <b class="font-semibold">ราคา</b> ต่ำสุด – สูงสุดของรายการในกลุ่ม ·
      <b class="font-semibold">ยอดรวม</b> ใช้ค่า total จาก API
    </p>
  </div>
</template>

<script setup lang="ts">
import type { Grade } from '~/types/api'
import type { TradeGroup, TradeRow } from '~/utils/summary'

const props = defineProps<{
  type: 'buy' | 'sell'
  groups: TradeGroup[]
  grand: TradeRow
  grades: Grade[]
}>()

const word = computed(() => (props.type === 'buy' ? 'ซื้อ' : 'ขาย'))
const colCount = computed(() => 5 + props.grades.length)
const subCount = computed(() => props.groups.reduce((n, g) => n + g.rows.length, 0))

// ---------- หน้าต่างรายละเอียดรายออเดอร์ ----------
const filter = useFilters()
const detail = ref<TradeRow | null>(null)
// ใช้แถวที่ผ่านตัวกรองแล้ว ตัวเลขในหน้าต่างจึงตรงกับแถวในตาราง
const detailLines = computed(() => {
  if (!detail.value) return []
  const lines = props.type === 'buy' ? filter.buyLines : filter.sellLines
  return lines.filter(l => l.subCategoryId === detail.value!.subCategoryId)
})

// ---------- เปิด/ปิด SubCategory ของแต่ละ Category ----------
const open = ref(new Set<string>())
const allOpen = computed(() => props.groups.length > 0 && props.groups.every(g => open.value.has(g.categoryId)))

function toggle(id: string) {
  const next = new Set(open.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  open.value = next
}
const expandAll = () => { open.value = new Set(props.groups.map(g => g.categoryId)) }
const collapseAll = () => { open.value = new Set() }

// กรองแล้วเหลือ Category เดียว → เปิดให้อัตโนมัติ
watch(() => props.groups.map(g => g.categoryId).join(), () => {
  if (props.groups.length === 1) open.value = new Set([props.groups[0]!.categoryId])
}, { immediate: true })

const toolBtn = 'rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 transition disabled:cursor-not-allowed disabled:opacity-40'

// โทนสีตามฝั่ง: ซื้อ = primary, ขาย = secondary (เขียนชื่อ class เต็มเพื่อให้ Tailwind สร้าง CSS ได้)
const t = computed(() => props.type === 'buy'
  ? {
      card: 'ring-primary-100',
      head: 'bg-primary-50 text-primary-800 border-primary-200',
      cat: 'bg-primary-100 border-primary-200',
      catText: 'text-primary-800',
      catTag: 'text-primary ring-primary-200',
      row: 'border-primary-50',
      hover: 'group-hover:bg-primary-50',
      foot: 'bg-primary text-white border-primary-700',
      gradeTag: 'bg-primary text-white',
      note: 'border-primary-100 bg-primary-50/50 text-primary-900/80',
      toolbar: 'border-primary-100',
      toolBtn: 'bg-white text-primary ring-primary-200 enabled:hover:bg-primary enabled:hover:text-white',
      chevron: 'bg-white text-primary ring-1 ring-primary-200',
      dot: 'bg-primary/60',
    }
  : {
      card: 'ring-secondary-100',
      head: 'bg-secondary-50 text-secondary-800 border-secondary-200',
      cat: 'bg-secondary-100 border-secondary-200',
      catText: 'text-secondary-800',
      catTag: 'text-secondary ring-secondary-200',
      row: 'border-secondary-50',
      hover: 'group-hover:bg-secondary-50',
      foot: 'bg-secondary text-white border-secondary-700',
      gradeTag: 'bg-secondary text-white',
      note: 'border-secondary-100 bg-secondary-50/50 text-secondary-800/80',
      toolbar: 'border-secondary-100',
      toolBtn: 'bg-white text-secondary ring-secondary-200 enabled:hover:bg-secondary enabled:hover:text-white',
      chevron: 'bg-white text-secondary ring-1 ring-secondary-200',
      dot: 'bg-secondary/60',
    })

// ใช้ border-separate เพื่อให้คอลัมน์/หัวตารางที่ sticky แสดงเส้นขอบถูกต้อง
const th = 'px-3 py-2.5 font-semibold border-b whitespace-nowrap'
const num = 'px-3 text-left tabular-nums whitespace-nowrap'
const firstCol = 'sticky-col min-w-40 max-w-40 sm:min-w-64 sm:max-w-64'
</script>
