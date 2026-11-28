<template>
  <section class="overflow-hidden rounded-2xl bg-white shadow-md shadow-primary/5 ring-1 ring-primary-100">
    <!-- หัว -->
    <div class="flex flex-wrap items-center gap-2 bg-gradient-to-r from-primary-50 to-secondary-50 p-4 sm:px-5">
      <button
        class="flex items-center gap-2 text-left lg:pointer-events-none"
        :aria-expanded="open"
        aria-controls="filter-body"
        @click="open = !open"
      >
        <span class="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-secondary text-white shadow-md shadow-primary/30">
          <svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h11A1.5 1.5 0 0 1 17 4.5v1.1a1.5 1.5 0 0 1-.44 1.06L12 11.2V16a1 1 0 0 1-1.45.9l-2-1A1 1 0 0 1 8 15v-3.8L3.44 6.66A1.5 1.5 0 0 1 3 5.6V4.5Z" /></svg>
        </span>
        <span class="font-bold text-primary-900">ตัวกรอง</span>
        <span v-if="filter.activeCount" class="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-white shadow-sm shadow-secondary/30">{{ filter.activeCount }}</span>
        <svg class="size-4 text-slate-500 transition lg:hidden" :class="{ 'rotate-180': open }" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" /></svg>
      </button>
      <button
        v-if="filter.activeCount"
        class="ml-auto rounded-lg px-2.5 py-1.5 text-sm font-medium text-secondary transition hover:bg-secondary-50"
        @click="filter.reset()"
      >
        ล้างทั้งหมด
      </button>
    </div>

    <!-- chip เงื่อนไขที่ใช้อยู่ -->
    <div v-if="chips.length" class="flex flex-wrap gap-2 bg-gradient-to-r from-primary-50 to-secondary-50 px-4 pb-4 sm:px-5">
      <button
        v-for="c in chips"
        :key="c.key"
        class="group inline-flex max-w-full items-center gap-1.5 rounded-full bg-primary py-1.5 pr-1.5 pl-3.5 text-sm font-medium text-white shadow-sm shadow-primary/30 transition hover:bg-primary-700"
        :aria-label="`ลบเงื่อนไข ${c.label}`"
        @click="c.clear()"
      >
        <span class="truncate">{{ c.label }}</span>
        <span class="grid size-5 place-items-center rounded-full bg-white/25 text-[11px] group-hover:bg-white group-hover:text-primary">✕</span>
      </button>
    </div>

    <!-- ฟอร์ม -->
    <div
      id="filter-body"
      class="grid gap-x-5 gap-y-4 border-t border-primary-100 p-4 sm:grid-cols-2 sm:px-5 xl:grid-cols-3"
      :class="open ? 'grid' : 'hidden lg:grid'"
    >
      <!-- วันที่ -->
      <div>
        <span :class="label">วันที่ (orderFinishedDate)</span>
        <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <input v-model="f.dateFrom" type="date" :max="f.dateTo || undefined" :class="input" aria-label="ตั้งแต่วันที่">
          <span class="text-slate-300">–</span>
          <input v-model="f.dateTo" type="date" :min="f.dateFrom || undefined" :class="input" aria-label="ถึงวันที่">
        </div>
      </div>

      <!-- หมวดหมู่ -->
      <div>
        <label :class="label" for="f-cat">หมวดหมู่ (Category)</label>
        <select id="f-cat" v-model="f.categoryId" :class="input">
          <option value="">ทุกหมวดหมู่</option>
          <option v-for="c in stock.categories" :key="c.categoryId" :value="c.categoryId">
            {{ c.categoryId }} · {{ c.categoryName }}
          </option>
        </select>
      </div>

      <!-- หมวดหมู่ย่อย -->
      <div>
        <label :class="label" for="f-sub">หมวดหมู่ย่อย (SubCategory)</label>
        <select id="f-sub" v-model="f.subCategoryId" :class="input" :disabled="!f.categoryId">
          <option value="">{{ f.categoryId ? `ทุกหมวดหมู่ย่อย (${subCategories.length})` : 'เลือกหมวดหมู่ก่อน' }}</option>
          <option v-for="s in subCategories" :key="s.subCategoryId" :value="s.subCategoryId">
            {{ s.subCategoryId }} · {{ s.subCategoryName }}
          </option>
        </select>
      </div>

      <!-- orderId -->
      <div>
        <label :class="label" for="f-order">หมายเลขคำสั่งซื้อ (orderId)</label>
        <div class="flex gap-2">
          <input
            id="f-order"
            v-model="f.orderId"
            :placeholder="f.orderIdMode === 'exact' ? 'เช่น UNII20240507100042' : 'เช่น 202405'"
            :class="input"
          >
          <div class="flex shrink-0 rounded-xl bg-primary-50 p-1 ring-1 ring-primary-100 text-sm font-medium" role="group" aria-label="รูปแบบการค้นหา orderId">
            <button
              v-for="m in (['contains', 'exact'] as const)"
              :key="m"
              class="rounded-lg px-2.5 transition"
              :class="f.orderIdMode === m ? 'bg-primary text-white shadow-sm shadow-primary/30' : 'text-primary-700/85 hover:text-primary'"
              :aria-pressed="f.orderIdMode === m"
              @click="f.orderIdMode = m"
            >
              {{ m === 'contains' ? 'มีคำนี้' : 'ตรงทั้งหมด' }}
            </button>
          </div>
        </div>
        <p class="mt-1.5 text-xs text-slate-500">
          {{ f.orderIdMode === 'exact' ? 'Exact — orderId ต้องตรงทุกตัวอักษร' : 'Contains — orderId มีข้อความนี้อยู่' }} · ไม่สนตัวพิมพ์เล็ก/ใหญ่
        </p>
      </div>

      <!-- ช่วงราคา -->
      <div>
        <span :class="label">ช่วงราคา (บาท/กก.)</span>
        <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <input v-model.number="f.priceMin" type="number" inputmode="decimal" min="0" placeholder="เริ่มต้น" :class="input" aria-label="ราคาเริ่มต้น">
          <span class="text-slate-300">–</span>
          <input v-model.number="f.priceMax" type="number" inputmode="decimal" min="0" placeholder="สุดท้าย" :class="input" aria-label="ราคาสุดท้าย">
        </div>
      </div>

      <!-- เกรด -->
      <div>
        <span :class="label">เกรด <span class="font-normal text-slate-500">(เลือกได้หลายเกรด)</span></span>
        <div class="grid grid-cols-4 gap-2">
          <button
            v-for="g in GRADES"
            :key="g"
            class="h-11 rounded-xl text-base font-semibold ring-1 transition"
            :class="f.grades.includes(g) ? 'bg-secondary text-white ring-secondary shadow-sm shadow-secondary/30' : 'bg-secondary-50/60 text-secondary-700 ring-secondary-100 hover:ring-secondary/50'"
            :aria-pressed="f.grades.includes(g)"
            @click="toggleGrade(g)"
          >
            {{ g }}
          </button>
        </div>
        <p class="mt-1.5 text-xs text-slate-500">ไม่เลือก = ทุกเกรด · เลือกแล้วยอดรวมนับเฉพาะเกรดนั้น</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { GRADES } from '~/utils/summary'
import type { Grade } from '~/types/api'

const stock = useStock()
const filter = useFilters()
const f = filter.filters

// มือถือ: พับเก็บได้ · จอใหญ่ (lg+): เปิดตลอด
const open = ref(false)

const subCategories = computed(() =>
  stock.categories.find(c => c.categoryId === f.categoryId)?.subcategory ?? [],
)

// เปลี่ยน category แล้วล้าง subCategory ที่ไม่ได้อยู่ใน category นั้น
watch(() => f.categoryId, () => {
  if (!subCategories.value.some(s => s.subCategoryId === f.subCategoryId)) f.subCategoryId = ''
})

function toggleGrade(g: Grade) {
  f.grades = f.grades.includes(g) ? f.grades.filter(x => x !== g) : [...f.grades, g]
}

const isNum = (v: unknown): v is number => typeof v === 'number' && !Number.isNaN(v)

// chip แสดงเงื่อนไขที่ใช้อยู่ กด × เพื่อลบทีละตัว
const chips = computed(() => {
  const list: { key: string, label: string, clear: () => void }[] = []
  if (f.dateFrom || f.dateTo)
    list.push({ key: 'date', label: `วันที่ ${f.dateFrom || '…'} – ${f.dateTo || '…'}`, clear: () => { f.dateFrom = ''; f.dateTo = '' } })
  if (f.categoryId)
    list.push({ key: 'cat', label: stock.categoryMap.get(f.categoryId)?.categoryName ?? f.categoryId, clear: () => { f.categoryId = '' } })
  if (f.subCategoryId)
    list.push({ key: 'sub', label: stock.subCategoryMap.get(f.subCategoryId) ?? f.subCategoryId, clear: () => { f.subCategoryId = '' } })
  if (f.orderId.trim())
    list.push({ key: 'order', label: `orderId ${f.orderIdMode === 'exact' ? '=' : '∋'} ${f.orderId.trim()}`, clear: () => { f.orderId = '' } })
  if (isNum(f.priceMin) || isNum(f.priceMax))
    list.push({ key: 'price', label: `ราคา ${isNum(f.priceMin) ? f.priceMin : '…'} – ${isNum(f.priceMax) ? f.priceMax : '…'}`, clear: () => { f.priceMin = null; f.priceMax = null } })
  if (f.grades.length)
    list.push({ key: 'grade', label: `เกรด ${GRADES.filter(g => f.grades.includes(g)).join(', ')}`, clear: () => { f.grades = [] } })
  return list
})

const input = 'h-11 w-full min-w-0 rounded-xl border border-primary-100 bg-primary-50/40 px-3 text-sm text-slate-800 transition placeholder:text-slate-500 hover:border-primary-200 focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500'
const label = 'mb-1.5 block text-sm font-semibold text-primary-900/90'
</script>
