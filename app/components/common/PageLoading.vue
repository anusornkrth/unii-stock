<template>
  <div class="space-y-6" role="status" aria-live="polite">
    <span class="sr-only">กำลังโหลดข้อมูล…</span>
    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <div v-for="i in 4" :key="i" class="h-28 animate-pulse rounded-2xl bg-white ring-1 ring-primary-100">
        <div class="m-5 h-3.5 w-1/2 rounded bg-primary-100" />
        <div class="mx-5 h-7 w-3/4 rounded bg-primary-100/70" />
      </div>
    </div>
    <div class="overflow-hidden rounded-2xl bg-white ring-1 ring-primary-100">
      <div class="h-14 bg-primary-50" />
      <div v-for="i in 6" :key="i" class="flex animate-pulse items-center gap-6 border-b border-primary-50 px-5 py-4">
        <div class="h-4 w-1/4 rounded bg-primary-100" />
        <div class="h-4 w-1/6 rounded bg-primary-100/70" />
        <div class="h-4 w-1/6 rounded bg-primary-100/70" />
        <div class="ml-auto h-4 w-1/6 rounded bg-primary-100" />
      </div>
      <p class="flex items-center justify-center gap-2 py-4 text-sm font-medium text-primary-800">
        <svg class="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-opacity=".25" stroke-width="4" /><path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" stroke-width="4" stroke-linecap="round" /></svg>
        กำลังโหลดข้อมูลจาก API…
      </p>
    </div>
  </div>
</template>
