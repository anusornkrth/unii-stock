<template>
  <div class="overflow-hidden rounded-2xl bg-white ring-1 ring-primary-100">
    <CommonScrollTable>
      <table class="w-full min-w-[860px] border-separate border-spacing-0 text-sm sm:text-[15px]">
        <thead class="sticky top-0 z-20 text-[13px]">
          <tr>
            <th rowspan="2" :class="[th, firstCol, 'z-30 pl-4 text-left']">สินค้า<br><span class="font-normal opacity-80">Category / SubCategory</span></th>
            <th colspan="3" :class="[th, 'border-b-transparent pb-1 text-left']">จำนวน <span class="font-normal opacity-80">(กก.)</span></th>
            <th colspan="3" :class="[th, 'border-b-transparent pb-1 text-left']">จำนวนเงิน <span class="font-normal opacity-80">(บาท)</span></th>
          </tr>
          <tr>
            <th :class="[th, 'pt-1 text-left']"><span class="rounded-md bg-primary px-2 py-0.5 text-white">ซื้อรวม</span></th>
            <th :class="[th, 'pt-1 text-left']"><span class="rounded-md bg-secondary px-2 py-0.5 text-white">ขายรวม</span></th>
            <th :class="[th, 'pt-1 text-left']"><span class="rounded-md bg-gradient-to-r from-primary to-secondary px-2 py-0.5 text-white">คงเหลือ</span></th>
            <th :class="[th, 'pt-1 text-left']"><span class="rounded-md bg-primary px-2 py-0.5 text-white">ยอดซื้อ</span></th>
            <th :class="[th, 'pt-1 text-left']"><span class="rounded-md bg-secondary px-2 py-0.5 text-white">ยอดขาย</span></th>
            <th :class="[th, 'pt-1 pr-4 text-left']"><span class="rounded-md bg-gradient-to-r from-primary to-secondary px-2 py-0.5 text-white">คงเหลือ</span></th>
          </tr>
        </thead>

        <tbody v-if="!groups.length">
          <tr>
            <td colspan="7" class="px-4 py-16 text-center">
              <p class="font-semibold text-primary-800">ไม่พบข้อมูลตามตัวกรอง</p>
              <p class="mt-1 text-xs text-slate-500">ลองปรับหรือล้างตัวกรองด้านบน</p>
            </td>
          </tr>
        </tbody>

        <tbody v-for="g in groups" :key="g.categoryId">
          <tr class="font-semibold text-primary-800">
            <td :class="[firstCol, cat, 'z-10 py-3 pr-3 pl-4']">
              <span class="mr-1.5 rounded-md bg-white px-1.5 py-0.5 font-mono text-xs text-primary ring-1 ring-primary-200">{{ g.categoryId }}</span>
              <span class="font-bold">{{ g.categoryName }}</span>
            </td>
            <td :class="[num, cat, 'py-3']">{{ fmtNum(g.subtotal.buyQty) }}</td>
            <td :class="[num, cat, 'py-3 text-secondary-800']">{{ fmtNum(g.subtotal.sellQty) }}</td>
            <td :class="[num, cat, neg(g.subtotal.remainQty), 'py-3 font-bold']">{{ fmtNum(g.subtotal.remainQty) }}</td>
            <td :class="[num, cat, 'py-3']">{{ fmtBaht(g.subtotal.buyTotal) }}</td>
            <td :class="[num, cat, 'py-3 text-secondary-800']">{{ fmtBaht(g.subtotal.sellTotal) }}</td>
            <td :class="[num, cat, neg(g.subtotal.remainTotal), 'py-3 pr-4 font-bold']">{{ fmtBaht(g.subtotal.remainTotal) }}</td>
          </tr>
          <tr v-for="r in g.rows" :key="r.subCategoryId" class="group">
            <td :class="[firstCol, row, 'z-10 bg-white py-3 pr-3 pl-4 sm:pl-8']">
              <p class="leading-snug text-slate-800">{{ r.subCategoryName }}</p>
              <p class="mt-0.5 font-mono text-xs text-slate-500">{{ r.subCategoryId }}</p>
            </td>
            <td :class="[num, row, 'py-3 text-primary-700']">{{ fmtNum(r.buyQty) }}</td>
            <td :class="[num, row, 'py-3 text-secondary-700']">{{ fmtNum(r.sellQty) }}</td>
            <td :class="[num, row, neg(r.remainQty) || 'text-primary-900', 'py-3 font-bold']">{{ fmtNum(r.remainQty) }}</td>
            <td :class="[num, row, 'py-3 text-primary-700']">{{ fmtBaht(r.buyTotal) }}</td>
            <td :class="[num, row, 'py-3 text-secondary-700']">{{ fmtBaht(r.sellTotal) }}</td>
            <td :class="[num, row, neg(r.remainTotal) || 'text-primary-900', 'py-3 pr-4 font-bold']">{{ fmtBaht(r.remainTotal) }}</td>
          </tr>
        </tbody>

        <tfoot v-if="groups.length" class="sticky bottom-0 z-20 font-bold">
          <tr>
            <td :class="[firstCol, foot, 'z-30 py-3.5 pr-3 pl-4']">รวมทั้งหมด</td>
            <td :class="[num, foot, 'py-3.5']">{{ fmtNum(grand.buyQty) }}</td>
            <td :class="[num, foot, 'py-3.5']">{{ fmtNum(grand.sellQty) }}</td>
            <td :class="[num, foot, grand.remainQty < 0 ? 'text-red-300' : '', 'py-3.5 text-base']">{{ fmtNum(grand.remainQty) }}</td>
            <td :class="[num, foot, 'py-3.5']">{{ fmtBaht(grand.buyTotal) }}</td>
            <td :class="[num, foot, 'py-3.5']">{{ fmtBaht(grand.sellTotal) }}</td>
            <td :class="[num, foot, grand.remainTotal < 0 ? 'text-red-300' : '', 'py-3.5 pr-4 text-base']">{{ fmtBaht(grand.remainTotal) }}</td>
          </tr>
        </tfoot>
      </table>
    </CommonScrollTable>
    <p class="border-t border-primary-100 bg-primary-50/50 px-4 py-3 text-[13px] leading-relaxed text-primary-900/80">
      <b class="font-semibold">จำนวนคงเหลือ</b> = จำนวนซื้อรวม − จำนวนขายรวม ·
      <b class="font-semibold">จำนวนเงินคงเหลือ</b> = ยอดรวมซื้อ − ยอดรวมขาย · ค่าติดลบแสดงเป็นสีแดง
    </p>
  </div>
</template>

<script setup lang="ts">
import type { BalanceGroup, BalanceRow } from '~/utils/summary'

defineProps<{ groups: BalanceGroup[], grand: BalanceRow }>()

const neg = (n: number) => (n < 0 ? 'text-red-600' : '')
// ใช้ border-separate เพื่อให้คอลัมน์/หัวตารางที่ sticky แสดงเส้นขอบถูกต้อง
const th = 'px-3 py-2.5 font-semibold border-b border-primary-200 whitespace-nowrap bg-primary-50 text-primary-800'
const num = 'px-3 text-left tabular-nums whitespace-nowrap'
const firstCol = 'sticky-col min-w-40 max-w-40 sm:min-w-64 sm:max-w-64'
const cat = 'bg-primary-100 border-b border-primary-200'
const row = 'border-b border-primary-50 group-hover:bg-primary-50'
const foot = 'border-t-2 border-primary-800 bg-primary-800 text-white'
</script>
