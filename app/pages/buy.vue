<template>
  <div class="space-y-6">
    <CommonPageHeader title="ฝั่งซื้อ" description="สรุปการซื้อเป็นราย SubCategory ภายใต้แต่ละ Category" />
    <CommonFilterPanel />
    <CommonPageLoading v-if="!stock.loaded && !stock.error" />
    <template v-else-if="stock.loaded">
      <BuyHighlights />
      <CommonTradeTable type="buy" :groups="filter.buySummary.groups" :grand="filter.buySummary.grand" :grades="filter.visibleGrades" />
      <CommonTotalsSummary />
    </template>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'ฝั่งซื้อ · Unii Stock Summary' })
const stock = useStock()
const filter = useFilters()

// ยิง API ทุกครั้งที่เข้าหน้านี้ (client-side)
onMounted(() => stock.fetchAll())
</script>
