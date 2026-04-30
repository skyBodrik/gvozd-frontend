<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler,
} from 'chart.js'
import type { StatMode, OverallStatistics } from '@/types'
import { api } from '@/api'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const props = defineProps<{ projectId: number }>()

const mode = ref<StatMode>('visibility')
const stats = ref<OverallStatistics | null>(null)
const loading = ref(false)

const modeLabels: Record<StatMode, string> = {
  visibility: 'Видимость',
  top3: 'Топ-3',
  top10: 'Топ-10',
  top30: 'Топ-30',
}

async function loadStats() {
  loading.value = true
  stats.value = await api.getStatistics(props.projectId, mode.value)
  loading.value = false
}

watch(() => [props.projectId, mode.value], loadStats, { immediate: true })

const chartData = computed(() => {
  if (!stats.value) return { labels: [], datasets: [] }
  const labels = stats.value.data.map(p => {
    const d = new Date(p.date)
    return `${d.getDate().toString().padStart(2,'0')}.${(d.getMonth()+1).toString().padStart(2,'0')}.${d.getFullYear()}`
  })
  return {
    labels,
    datasets: [
      {
        label: 'Yandex.ru',
        data: stats.value.data.map(p => p.yandex),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245,158,11,0.1)',
        pointBackgroundColor: '#f59e0b',
        pointRadius: 3,
        pointHoverRadius: 5,
        tension: 0.3,
        borderWidth: 2,
      },
      {
        label: 'Google.ru',
        data: stats.value.data.map(p => p.google),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.1)',
        pointBackgroundColor: '#3b82f6',
        pointRadius: 3,
        pointHoverRadius: 5,
        tension: 0.3,
        borderWidth: 2,
      },
    ],
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index' as const, intersect: false },
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: { font: { size: 11, family: 'PT Sans' }, boxWidth: 12, padding: 12 },
    },
    tooltip: {
      backgroundColor: '#fff',
      titleColor: '#374151',
      bodyColor: '#374151',
      borderColor: '#d1d5db',
      borderWidth: 1,
      titleFont: { size: 11 },
      bodyFont: { size: 11 },
      padding: 8,
    },
  },
  scales: {
    x: {
      grid: { color: '#f3f4f6' },
      ticks: { font: { size: 10, family: 'PT Sans' }, color: '#9ca3af', maxRotation: 0 },
    },
    y: {
      grid: { color: '#f3f4f6' },
      ticks: { font: { size: 10, family: 'PT Sans' }, color: '#9ca3af' },
    },
  },
}))
</script>

<template>
  <div class="seo-panel">
    <!-- Header -->
    <div class="flex items-center justify-between px-3 py-2 border-b border-gray-200">
      <span class="text-xs font-semibold text-gray-700">Общая статистика</span>
      <div class="flex items-center gap-1">
        <!-- Mode tabs -->
        <button
          v-for="(label, key) in modeLabels"
          :key="key"
          :class="mode === key ? 'seo-tab-active' : 'seo-tab-inactive'"
          @click="mode = key as StatMode"
        >{{ label }}</button>

        <div class="w-px h-4 bg-gray-300 mx-1"></div>

        <!-- Actions -->
        <button class="seo-btn seo-btn-secondary">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
          </svg>
          Сохранить
        </button>
        <button class="seo-btn seo-btn-secondary">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          Справка
        </button>
        <button class="seo-btn seo-btn-secondary px-2">✕</button>
      </div>
    </div>

    <!-- Chart -->
    <div class="p-3 relative" style="height: 220px;">
      <div v-if="loading" class="absolute inset-0 flex items-center justify-center bg-white/70 z-10">
        <div class="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
      <Line v-if="stats" :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>
