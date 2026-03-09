<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import dayjs from 'dayjs'
import { normalizeTimezone, parseStoredCities, toCityRecord } from './utils/timeUtils'

const STORAGE_KEY = 'world-clock-cities'

const availableTimezones = Intl.supportedValuesOf('timeZone')
const localTimezone = normalizeTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone)

function loadInitialCities() {
  // 同步读取 LocalStorage，避免应用首屏渲染后再闪烁替换。
  const stored = parseStoredCities(localStorage.getItem(STORAGE_KEY), availableTimezones)
  if (stored.length > 0) {
    return stored
  }

  return [toCityRecord(localTimezone)]
}

const cities = ref(loadInitialCities())
const currentTimestamp = ref(Date.now())
let timerId = null

const clockCount = computed(() => cities.value.length)

function ensureDefaultCity() {
  const hasLocal = cities.value.some((city) => city.timezone === localTimezone)
  if (!hasLocal) {
    cities.value = [toCityRecord(localTimezone, true), ...cities.value]
  } else {
    cities.value = cities.value.map((city) => {
      if (city.timezone === localTimezone) {
        return { ...city, fixed: true }
      }
      return city
    })
  }
}

function saveCities() {
  // 所有城市变更统一写回 LocalStorage，保持刷新后顺序与状态一致。
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cities.value))
}

function addCity(timezone) {
  const normalized = normalizeTimezone(timezone)
  if (!normalized) {
    return
  }

  if (cities.value.some((city) => city.timezone === normalized)) {
    return
  }

  cities.value = [...cities.value, toCityRecord(normalized)]
  saveCities()
}

function removeCity(timezone) {
  if (timezone === localTimezone) {
    return
  }

  cities.value = cities.value.filter((city) => city.timezone !== timezone)
  saveCities()
}

function onVisibilityChange() {
  if (document.visibilityState === 'visible') {
    if (!timerId) {
      timerId = window.setInterval(() => {
        currentTimestamp.value = Date.now()
      }, 1000)
    }
  } else if (timerId) {
    window.clearInterval(timerId)
    timerId = null
  }
}

ensureDefaultCity()
saveCities()

onMounted(() => {
  // 全局唯一时间源：只在根组件维护一个定时器，子组件仅消费当前时间戳。
  timerId = window.setInterval(() => {
    currentTimestamp.value = Date.now()
  }, 1000)

  document.addEventListener('visibilitychange', onVisibilityChange)
})

onBeforeUnmount(() => {
  if (timerId) {
    window.clearInterval(timerId)
    timerId = null
  }

  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-900">
    <div class="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-8 sm:px-6">
      <header class="mb-6 flex items-end justify-between border-b border-slate-200 pb-4">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-slate-500">World Clock</p>
          <h1 class="text-2xl font-bold sm:text-3xl">世界时钟</h1>
          <p class="text-sm text-slate-500">本地时间：{{ dayjs(currentTimestamp).format('YYYY-MM-DD HH:mm:ss') }}</p>
        </div>
        <div class="text-right text-sm text-slate-500">
          <p>{{ clockCount }} 个城市</p>
          <p>{{ localTimezone }}</p>
        </div>
      </header>

      <nav class="mb-6 flex gap-3 text-sm">
        <RouterLink
          to="/"
          class="rounded-full border border-slate-300 px-4 py-2 text-slate-600 transition hover:border-slate-400 hover:text-slate-900"
          active-class="border-slate-900 text-slate-900"
        >
          时钟
        </RouterLink>
        <RouterLink
          to="/about"
          class="rounded-full border border-slate-300 px-4 py-2 text-slate-600 transition hover:border-slate-400 hover:text-slate-900"
          active-class="border-slate-900 text-slate-900"
        >
          关于
        </RouterLink>
      </nav>

      <main class="flex-1">
        <RouterView v-slot="{ Component }">
          <component
            :is="Component"
            :cities="cities"
            :current-timestamp="currentTimestamp"
            :local-timezone="localTimezone"
            :on-add-city="addCity"
            :on-remove-city="removeCity"
          />
        </RouterView>
      </main>
    </div>
  </div>
</template>
