<script setup>
import { computed } from 'vue'
import { formatDate, formatOffsetText, formatTime } from '../utils/timeUtils'

const props = defineProps({
  city: {
    type: Object,
    required: true,
  },
  currentTimestamp: {
    type: Number,
    required: true,
  },
  localTimezone: {
    type: String,
    required: true,
  },
  onRemoveCity: {
    type: Function,
    required: true,
  },
})

const displayDate = computed(() => formatDate(props.currentTimestamp, props.city.timezone))
const displayTime = computed(() => formatTime(props.currentTimestamp, props.city.timezone))
const offsetText = computed(() => formatOffsetText(props.currentTimestamp, props.city.timezone, props.localTimezone))
const canRemove = computed(() => !props.city.fixed)

function removeCurrentCity() {
  props.onRemoveCity(props.city.timezone)
}
</script>

<template>
  <article class="group rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm sm:px-6">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h3 class="text-lg font-semibold text-slate-900">{{ city.label }}</h3>
        <p class="text-xs uppercase tracking-wide text-slate-400">{{ city.timezone }}</p>
      </div>
      <button
        v-if="canRemove"
        type="button"
        class="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-400 opacity-70 transition hover:border-slate-400 hover:text-slate-700 sm:opacity-0 sm:group-hover:opacity-100"
        @click="removeCurrentCity"
      >
        删除
      </button>
      <span v-else class="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-500">本地</span>
    </div>

    <p class="mt-3 text-sm text-slate-500">{{ displayDate }}</p>
    <p class="mt-1 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">{{ displayTime }}</p>
    <p class="mt-2 text-xs text-slate-500">{{ offsetText }}</p>
  </article>
</template>
