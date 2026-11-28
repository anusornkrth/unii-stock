<template>
  <details class="rounded-xl bg-white shadow-sm ring-1 ring-gray-100">
    <summary class="cursor-pointer select-none p-4 font-semibold text-gray-800">{{ title }}</summary>
    <pre class="max-h-96 overflow-auto border-t border-gray-100 bg-gray-900 p-4 text-xs text-green-300">{{ JSON.stringify(data, null, 2) }}</pre>
  </details>
</template>

<script setup lang="ts">
defineProps<{ title: string, data: unknown }>()
</script>
