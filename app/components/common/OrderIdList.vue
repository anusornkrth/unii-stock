<template>
  <div class="w-56">
    <ul class="flex flex-wrap gap-1">
      <li
        v-for="id in ids.slice(0, PREVIEW)"
        :key="id"
        class="rounded-md bg-primary-50 px-1.5 py-0.5 font-mono text-xs text-primary-700 ring-1 ring-primary-100"
      >
        {{ id }}
      </li>
    </ul>
    <button
      class="mt-1.5 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ring-1 transition"
      :class="accent === 'secondary'
        ? 'bg-secondary-50 text-secondary-800 ring-secondary-200 hover:bg-secondary hover:text-white'
        : 'bg-primary-50 text-primary-800 ring-primary-200 hover:bg-primary hover:text-white'"
      @click.stop="emit('open')"
    >
      ดูรายละเอียด {{ ids.length }} ออเดอร์
      <svg class="size-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7.3 15.7a1 1 0 0 1 0-1.4l4.3-4.3-4.3-4.3a1 1 0 0 1 1.4-1.4l5 5a1 1 0 0 1 0 1.4l-5 5a1 1 0 0 1-1.4 0Z" /></svg>
    </button>
  </div>
</template>

<script setup lang="ts">
// รูปแบบ: orderId ที่ไม่ซ้ำ เรียงตามวันที่ (เก่า → ใหม่) แสดง 2 รายการแรก
// กด "ดูรายละเอียด" เพื่อเปิดหน้าต่างรายออเดอร์ (OrderDetailModal)
defineProps<{ ids: string[], accent?: 'primary' | 'secondary' }>()
const emit = defineEmits<{ open: [] }>()
const PREVIEW = 2
</script>
