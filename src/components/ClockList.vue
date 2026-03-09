<script setup>
import ClockCard from './ClockCard.vue'

defineProps({
  cities: {
    type: Array,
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
</script>

<template>
  <div class="space-y-3">
    <ClockCard
      v-for="city in cities"
      :key="city.timezone"
      :city="city"
      :current-timestamp="currentTimestamp"
      :local-timezone="localTimezone"
      :on-remove-city="onRemoveCity"
    />
  </div>
</template>
