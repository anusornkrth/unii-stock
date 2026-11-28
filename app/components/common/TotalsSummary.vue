<template>
  <section class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-800 p-4 text-white shadow-xl shadow-primary/25 sm:p-6">
    <h2 class="text-base font-semibold text-white">สรุปซื้อ / ขาย / คงเหลือ <span class="font-normal text-white/70">· ตามตัวกรอง</span></h2>
    <div class="mt-4 grid gap-3 sm:grid-cols-3 sm:gap-4">
      <div class="rounded-xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
        <p class="flex items-center gap-2 text-sm font-medium text-white/90"><span class="size-2 rounded-full bg-primary-200" />ซื้อ</p>
        <p class="mt-2 text-xl font-bold tabular-nums">{{ fmtNum(buy.quantity) }} <span class="text-sm font-normal text-white/75">กก.</span></p>
        <p class="text-sm text-white/90 tabular-nums">{{ fmtBaht(buy.total) }}</p>
      </div>
      <div class="rounded-xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
        <p class="flex items-center gap-2 text-sm font-medium text-white/90"><span class="size-2 rounded-full bg-secondary-200" />ขาย</p>
        <p class="mt-2 text-xl font-bold tabular-nums">{{ fmtNum(sell.quantity) }} <span class="text-sm font-normal text-white/75">กก.</span></p>
        <p class="text-sm text-white/90 tabular-nums">{{ fmtBaht(sell.total) }}</p>
      </div>
      <div class="rounded-xl bg-white p-4 text-primary-900 shadow-lg">
        <p class="text-sm font-semibold text-secondary">คงเหลือ (ซื้อ − ขาย)</p>
        <p class="mt-2 text-xl font-bold tabular-nums">{{ fmtNum(remainQty) }} <span class="text-sm font-normal text-primary-900/75">กก.</span></p>
        <p class="text-sm text-primary-700 tabular-nums">{{ fmtBaht(remainTotal) }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// สรุป ซื้อ / ขาย / คงเหลือ ด้านล่างของทุกหน้า (ตามตัวกรองที่เลือก)
const filter = useFilters()
const buy = computed(() => filter.buySummary.grand)
const sell = computed(() => filter.sellSummary.grand)
const remainQty = computed(() => buy.value.quantity - sell.value.quantity)
const remainTotal = computed(() => buy.value.total - sell.value.total)
</script>
