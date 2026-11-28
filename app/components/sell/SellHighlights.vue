<template>
  <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
    <CommonStatCard solid label="จำนวนขายรวม" :value="`${fmtNum(s.grand.quantity)} กก.`" tone="secondary" />
    <CommonStatCard label="ยอดรวมขาย" :value="fmtBaht(s.grand.total)" tone="secondary" />
    <CommonStatCard label="ราคาขาย (บาท/กก.)" :value="fmtPriceRange(s.grand.priceMin, s.grand.priceMax)" hint="ต่ำสุด – สูงสุด" tone="neutral" />
    <CommonStatCard label="ออเดอร์ขาย" :value="s.grand.orderIds.length" :hint="`${s.groups.length} หมวดหมู่ · ${subCount} สินค้า`" tone="neutral" />
  </div>
</template>

<script setup lang="ts">
const filter = useFilters()
const s = computed(() => filter.sellSummary)
const subCount = computed(() => s.value.groups.reduce((n, g) => n + g.rows.length, 0))
</script>
