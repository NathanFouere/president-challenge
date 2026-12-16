<script setup lang="ts">
import type { ChartOptions } from 'chart.js';
import { Doughnut } from 'vue-chartjs';
import type { ChartDataDTO } from '@president-challenge/shared/dist/chart/ChartDataDTO';

defineProps<{
  data: ChartDataDTO;
}>();

const chartOptions = ref<ChartOptions<'doughnut'>>({
  responsive: true,
  maintainAspectRatio: true,
  rotation: -90,
  circumference: 180,
  plugins: {
    legend: {
      display: true,
      position: 'bottom',
      fullSize: true,
      onClick: () => {},
    },
  },
});
</script>

<template>
  <Doughnut
    :data="data"
    :options="chartOptions"
  />
</template>
