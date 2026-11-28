<template>
  <div v-if="stock.error" class="mb-6 flex flex-col gap-3 rounded-2xl bg-red-50 p-5 text-red-800 ring-1 ring-red-200 sm:flex-row sm:items-center" role="alert">
    <div class="flex-1">
      <p class="font-semibold">โหลดข้อมูลจาก API ไม่สำเร็จ</p>
      <p class="mt-1 font-mono text-sm break-all text-red-700">{{ stock.error }}</p>
    </div>
    <button
      class="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-80"
      :disabled="stock.loading"
      @click="stock.fetchAll()"
    >
      {{ stock.loading ? 'กำลังลองใหม่…' : 'ลองใหม่' }}
    </button>
  </div>
</template>

<script setup lang="ts">
const stock = useStock()
</script>
