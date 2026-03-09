<script setup>
import AddCityModal from '../components/AddCityModal.vue'
import ClockList from '../components/ClockList.vue'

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
  onAddCity: {
    type: Function,
    required: true,
  },
  onRemoveCity: {
    type: Function,
    required: true,
  },
})
</script>

<template>
  <section class="space-y-6">
    <ClockList
      :cities="cities"
      :current-timestamp="currentTimestamp"
      :local-timezone="localTimezone"
      :on-remove-city="onRemoveCity"
    />

    <AddCityModal :cities="cities" :on-add-city="onAddCity" />
  </section>
</template>
