<template>
  <header class="sticky top-0 z-40 bg-gradient-to-r from-primary via-primary-700 to-secondary text-white shadow-lg shadow-primary/20">
    <div class="mx-auto max-w-7xl px-4 sm:px-6">
      <div class="flex h-16 items-center gap-6">
        <NuxtLink to="/buy" class="flex shrink-0 items-center gap-2.5">
          <span class="grid size-9 place-items-center rounded-xl bg-white text-base font-extrabold shadow-md">
            <span class="bg-gradient-to-br from-primary to-secondary bg-clip-text text-transparent">U</span>
          </span>
          <span class="leading-tight">
            <span class="block text-sm font-bold">Unii Stock</span>
            <span class="block text-xs text-white/85">สรุปซื้อ · ขาย · คงเหลือ</span>
          </span>
        </NuxtLink>

        <nav class="hidden gap-1 rounded-2xl bg-white/10 p-1 ring-1 ring-white/15 md:flex" aria-label="เมนูหลัก">
          <NuxtLink v-for="l in links" :key="l.to" :to="l.to" :class="pill" :active-class="active">
            {{ l.label }}
          </NuxtLink>
        </nav>

        <NuxtLink
          to="/debug"
          class="ml-auto rounded-lg px-2.5 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white"
          active-class="!bg-white/20 !text-white"
        >
          API debug
        </NuxtLink>
      </div>

      <!-- มือถือ / แท็บเล็ตเล็ก: เมนูเต็มความกว้าง -->
      <nav class="grid grid-cols-3 gap-1 pb-3 md:hidden" aria-label="เมนูหลัก">
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" :class="[pill, 'px-2 ring-1 ring-white/25']" :active-class="active">
          {{ l.label }}
        </NuxtLink>
      </nav>
    </div>

    <!-- แถบโหลดตอนกำลังยิง API -->
    <div v-if="stock.loading" class="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-white/20" role="progressbar" aria-label="กำลังโหลดข้อมูล">
      <div class="h-full w-1/3 animate-[loading_1.1s_ease-in-out_infinite] rounded-full bg-white" />
    </div>
  </header>
</template>

<script setup lang="ts">
const stock = useStock()
const links = [
  { to: '/buy', label: 'ฝั่งซื้อ' },
  { to: '/sell', label: 'ฝั่งขาย' },
  { to: '/balance', label: 'คงเหลือ' },
]
const pill = 'flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-white/80 transition hover:bg-white/15 hover:text-white'
const active = '!bg-white !text-primary shadow-lg shadow-primary-900/20'
</script>
