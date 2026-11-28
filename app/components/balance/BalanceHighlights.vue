<template>
  <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
    <CommonStatCard
      solid
      label="จำนวนคงเหลือ"
      :value="`${fmtNum(s.grand.remainQty)} กก.`"
      :hint="`ซื้อ ${fmtNum(s.grand.buyQty)} − ขาย ${fmtNum(s.grand.sellQty)}`"
      :tone="s.grand.remainQty < 0 ? 'negative' : 'primary'"
    />
    <CommonStatCard
      solid
      label="จำนวนเงินคงเหลือ"
      :value="fmtBaht(s.grand.remainTotal)"
      :hint="`ซื้อ ${fmtBaht(s.grand.buyTotal)} − ขาย ${fmtBaht(s.grand.sellTotal)}`"
      :tone="s.grand.remainTotal < 0 ? 'negative' : 'secondary'"
    />
    <CommonStatCard label="สินค้าที่มีความเคลื่อนไหว" :value="s.groups.reduce((n, g) => n + g.rows.length, 0)" :hint="`${s.groups.length} หมวดหมู่`" tone="neutral" />
    <CommonStatCard label="สินค้าที่คงเหลือติดลบ" :value="negativeCount" hint="ขายมากกว่าที่ซื้อในช่วงที่เลือก" :tone="negativeCount ? 'negative' : 'neutral'" />
  </div>
</template>

<script setup lang="ts">
const filter = useFilters()
const s = computed(() => filter.balanceSummary)
const negativeCount = computed(() => s.value.groups.reduce((n, g) => n + g.rows.filter(r => r.remainQty < 0).length, 0))
</script>
