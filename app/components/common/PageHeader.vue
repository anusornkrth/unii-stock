<template>
  <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-xl shadow-primary/20 sm:p-7" :class="banner">
    <!-- วงกลมตกแต่ง -->
    <span class="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-white/10 blur-2xl" />
    <span class="pointer-events-none absolute -bottom-20 left-1/3 size-48 rounded-full bg-secondary/40 blur-3xl" />

    <div class="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-xs font-semibold tracking-widest text-white/80 uppercase">Unii Stock Summary</p>
        <h1 class="mt-1 text-2xl font-bold tracking-tight sm:text-4xl">{{ title }}</h1>
        <p v-if="description" class="mt-1.5 max-w-xl text-sm text-white/90 sm:text-base">{{ description }}</p>
      </div>

      <div class="flex items-center gap-3 text-sm text-white/90">
        <span v-if="stock.fetchedAt" class="hidden sm:inline">
          อัปเดต {{ new Date(stock.fetchedAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) }} น.
        </span>
        <button
          class="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 font-semibold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white hover:text-primary disabled:opacity-50"
          :disabled="stock.loading"
          @click="stock.fetchAll()"
        >
          <svg class="size-4" :class="{ 'animate-spin': stock.loading }" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M15.3 5.7A6.5 6.5 0 0 0 3.6 9.1a1 1 0 0 1-2-.3A8.5 8.5 0 0 1 16.7 4.3V3a1 1 0 1 1 2 0v4a1 1 0 0 1-1 1h-4a1 1 0 1 1 0-2h1.6ZM3.3 12h-1.6a1 1 0 0 1 0-2h4a1 1 0 0 1 1 1v4a1 1 0 1 1-2 0v-1.3a8.5 8.5 0 0 0 15.1-4.6 1 1 0 0 1 2 .3A6.5 6.5 0 0 1 3.3 12Z" clip-rule="evenodd" /></svg>
          {{ stock.loading ? 'กำลังโหลด' : 'โหลดข้อมูลใหม่' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ title: string, description?: string, accent?: 'primary' | 'secondary' | 'slate' }>()
const stock = useStock()

// banner สีตามหน้า: ซื้อ = primary, ขาย = secondary, คงเหลือ = ไล่สีทั้งสอง
const banner = computed(() => ({
  primary: 'from-primary to-primary-800',
  secondary: 'from-secondary to-secondary-800',
  slate: 'from-primary via-primary-700 to-secondary',
}[props.accent ?? 'primary']))
</script>
