<template>
  <div class="rounded-2xl p-4 shadow-sm ring-1 sm:p-5" :class="styles.card">
    <p class="flex items-center gap-2 text-sm font-semibold" :class="styles.label">
      <span class="size-2 shrink-0 rounded-full" :class="styles.dot" />{{ label }}
    </p>
    <p class="mt-2 text-base font-bold tracking-tight break-words tabular-nums min-[400px]:text-lg sm:text-2xl" :class="styles.value">
      {{ value }}
    </p>
    <p v-if="hint" class="mt-1 text-xs leading-snug sm:text-sm" :class="styles.hint">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  label: string
  value: string | number
  hint?: string
  tone?: 'primary' | 'secondary' | 'positive' | 'negative' | 'neutral'
  solid?: boolean // การ์ดเด่น พื้นไล่สี
}>()

const styles = computed(() => {
  if (props.solid) {
    return props.tone === 'secondary'
      ? { card: 'bg-gradient-to-br from-secondary to-secondary-800 text-white ring-secondary/30 shadow-lg shadow-secondary/25', label: 'text-white/90', value: 'text-white', hint: 'text-white/85', dot: 'bg-white' }
      : props.tone === 'negative'
        ? { card: 'bg-gradient-to-br from-red-500 to-red-700 text-white ring-red-500/30 shadow-lg shadow-red-500/25', label: 'text-white/90', value: 'text-white', hint: 'text-white/85', dot: 'bg-white' }
        : { card: 'bg-gradient-to-br from-primary to-primary-800 text-white ring-primary/30 shadow-lg shadow-primary/25', label: 'text-white/90', value: 'text-white', hint: 'text-white/85', dot: 'bg-white' }
  }
  return {
    primary: { card: 'bg-gradient-to-br from-white to-primary-50 ring-primary-100', label: 'text-primary-700/80', value: 'text-primary', hint: 'text-primary-700/75', dot: 'bg-primary' },
    secondary: { card: 'bg-gradient-to-br from-white to-secondary-50 ring-secondary-100', label: 'text-secondary-700/80', value: 'text-secondary', hint: 'text-secondary-700/75', dot: 'bg-secondary' },
    positive: { card: 'bg-gradient-to-br from-white to-emerald-50 ring-emerald-100', label: 'text-emerald-700/80', value: 'text-emerald-600', hint: 'text-emerald-700/75', dot: 'bg-emerald-500' },
    negative: { card: 'bg-gradient-to-br from-white to-red-50 ring-red-100', label: 'text-red-700/80', value: 'text-red-600', hint: 'text-red-700/75', dot: 'bg-red-500' },
    neutral: { card: 'bg-white ring-primary-100', label: 'text-slate-500', value: 'text-primary-900', hint: 'text-slate-500', dot: 'bg-gradient-to-br from-primary to-secondary' },
  }[props.tone ?? 'primary']
})
</script>
