<script setup>
import { computed, ref } from 'vue'
import cityTimezones from '../data/cityTimezones.json'

const props = defineProps({
  cities: {
    type: Array,
    required: true,
  },
  onAddCity: {
    type: Function,
    required: true,
  },
})

const keyword = ref('')

const selectedSet = computed(() => new Set(props.cities.map((city) => city.timezone)))

const filteredCities = computed(() => {
  const normalizedKeyword = keyword.value.trim().toLowerCase()

  return cityTimezones
    .filter((item) => {
      if (selectedSet.value.has(item.timezone)) {
        return false
      }

      if (!normalizedKeyword) {
        return true
      }

      return item.searchTerms.some((term) => term.toLowerCase().includes(normalizedKeyword))
    })
    .slice(0, 12)
})

function addCity(timezone) {
  props.onAddCity(timezone)
  keyword.value = ''
}
</script>

<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
    <h2 class="text-base font-semibold text-slate-900">添加城市</h2>
    <input
      v-model="keyword"
      type="text"
      class="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-0 placeholder:text-slate-400 focus:border-slate-500"
      placeholder="输入城市或时区（中英文均可）"
    />

    <div class="mt-3 max-h-64 space-y-2 overflow-y-auto">
      <button
        v-for="item in filteredCities"
        :key="item.timezone"
        type="button"
        class="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left text-sm text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
        @click="addCity(item.timezone)"
      >
        <span>{{ item.label }}</span>
        <span class="text-xs text-slate-400">{{ item.timezone }}</span>
      </button>

      <p v-if="filteredCities.length === 0" class="rounded-xl border border-dashed border-slate-300 px-3 py-4 text-center text-sm text-slate-500">
        没有匹配的城市
      </p>
    </div>
  </section>
</template>
