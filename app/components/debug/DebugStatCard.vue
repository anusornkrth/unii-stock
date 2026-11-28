<template>
  <div class="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
    <p class="text-xs text-gray-500">{{ label }}</p>
    <p
      class="mt-1 text-2xl font-semibold"
      :class="{ 'text-primary': tone === 'primary' || !tone, 'text-secondary': tone === 'secondary', 'text-amber-600': tone === 'warn' }"
    >
      {{ value }}
    </p>
    <p v-if="hint" class="mt-1 text-xs text-gray-500">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string, value: string | number, hint?: string, tone?: 'primary' | 'secondary' | 'warn' }>()
</script>
