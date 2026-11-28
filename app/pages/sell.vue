<template>
  <div class="space-y-6">
    <CommonPageHeader accent="secondary" title="ฝั่งขาย" description="สรุปการขายเป็นราย SubCategory ภายใต้แต่ละ Category" />
    <CommonFilterPanel />
    <CommonPageLoading v-if="!stock.loaded && !stock.error" />
    <template v-else-if="stock.loaded">
      <SellHighlights />
      <CommonTradeTable type="sell" :groups="filter.sellSummary.groups" :grand="filter.sellSummary.grand" :grades="filter.visibleGrades" />
      <CommonTotalsSummary />
    </template>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'ฝั่งขาย · Unii Stock Summary' })
const stock = useStock()
const filter = useFilters()

// ยิง API ทุกครั้งที่เข้าหน้านี้ (client-side)
onMounted(() => stock.fetchAll())
</script>
