<template>
  <div class="space-y-6">
    <CommonPageHeader accent="slate" title="คงเหลือ" description="คำนวณจาก ซื้อ − ขาย เป็นราย SubCategory ภายใต้แต่ละ Category" />
    <CommonFilterPanel />
    <CommonPageLoading v-if="!stock.loaded && !stock.error" />
    <template v-else-if="stock.loaded">
      <BalanceHighlights />
      <BalanceTable :groups="filter.balanceSummary.groups" :grand="filter.balanceSummary.grand" />
      <CommonTotalsSummary />
    </template>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'คงเหลือ · Unii Stock Summary' })
const stock = useStock()
const filter = useFilters()

// ยิง API ทุกครั้งที่เข้าหน้านี้ (client-side)
onMounted(() => stock.fetchAll())
</script>
