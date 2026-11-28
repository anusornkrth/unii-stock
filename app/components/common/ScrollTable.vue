<template>
  <div>
    <div
      v-if="overflow"
      class="flex items-center justify-between gap-3 border-b border-primary-100 bg-primary-50/70 px-4 py-2.5 text-sm font-medium text-primary-700"
    >
      <span class="flex items-center gap-1.5">
        <svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.7 5.3a1 1 0 0 1 0 1.4L4.4 9H15.6l-2.3-2.3a1 1 0 1 1 1.4-1.4l4 4a1 1 0 0 1 0 1.4l-4 4a1 1 0 0 1-1.4-1.4l2.3-2.3H4.4l2.3 2.3a1 1 0 1 1-1.4 1.4l-4-4a1 1 0 0 1 0-1.4l4-4a1 1 0 0 1 1.4 0Z" /></svg>
        เลื่อนซ้าย–ขวาเพื่อดูคอลัมน์ทั้งหมด
      </span>
      <div class="flex gap-1">
        <button
          class="grid size-7 place-items-center rounded-lg bg-white text-primary ring-1 ring-primary-200 transition hover:bg-primary hover:text-white disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-primary"
          :disabled="!canLeft"
          aria-label="เลื่อนไปซ้าย"
          @click="scrollStep(-1)"
        >
          <svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M12.7 4.3a1 1 0 0 1 0 1.4L8.4 10l4.3 4.3a1 1 0 0 1-1.4 1.4l-5-5a1 1 0 0 1 0-1.4l5-5a1 1 0 0 1 1.4 0Z" /></svg>
        </button>
        <button
          class="grid size-7 place-items-center rounded-lg bg-white text-primary ring-1 ring-primary-200 transition hover:bg-primary hover:text-white disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-primary"
          :disabled="!canRight"
          aria-label="เลื่อนไปขวา"
          @click="scrollStep(1)"
        >
          <svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7.3 15.7a1 1 0 0 1 0-1.4l4.3-4.3-4.3-4.3a1 1 0 0 1 1.4-1.4l5 5a1 1 0 0 1 0 1.4l-5 5a1 1 0 0 1-1.4 0Z" /></svg>
        </button>
      </div>
    </div>

    <div class="relative">
      <div
        ref="el"
        class="scrollbar-visible overflow-auto overscroll-x-contain"
        :style="{ maxHeight }"
        :data-scrolled="canLeft"
        tabindex="0"
        @scroll.passive="update"
      >
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// กล่องเลื่อนตาราง: scrollbar ซ้าย-ขวา/บน-ล่าง, ปุ่มเลื่อน, เงาบอกว่ายังมีคอลัมน์ต่อ
withDefaults(defineProps<{ maxHeight?: string }>(), { maxHeight: '70vh' })

const el = ref<HTMLElement>()
const canLeft = ref(false)
const canRight = ref(false)
const overflow = computed(() => canLeft.value || canRight.value)

function update() {
  const e = el.value
  if (!e) return
  canLeft.value = e.scrollLeft > 2
  canRight.value = e.scrollLeft + e.clientWidth < e.scrollWidth - 2
}

function scrollStep(dir: 1 | -1) {
  const e = el.value
  if (e) e.scrollBy({ left: dir * e.clientWidth * 0.6, behavior: 'smooth' })
}

let ro: ResizeObserver | undefined
onMounted(() => {
  update()
  ro = new ResizeObserver(update)
  if (el.value) {
    ro.observe(el.value)
    if (el.value.firstElementChild) ro.observe(el.value.firstElementChild)
  }
})
onBeforeUnmount(() => ro?.disconnect())
</script>
