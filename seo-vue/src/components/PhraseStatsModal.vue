<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Tooltip, Legend,
} from 'chart.js'
import type { Phrase, PositionHistory } from '@/types'
import { api } from '@/api'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend)

const props = defineProps<{ phrase: Phrase | null }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const tab = ref<'history' | 'landing'>('history')
const history = ref<PositionHistory[]>([])
const loading = ref(false)

watch(() => props.phrase, async (p) => {
  if (!p) return
  tab.value = 'history'
  loading.value = true
  history.value = await api.getPhraseHistory(p.id)
  loading.value = false
}, { immediate: true })

// Group history by engine+region
const series = computed(() => {
  const map = new Map<string, PositionHistory[]>()
  for (const h of history.value) {
    const key = `${h.engine} - ${h.region}`
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(h)
  }
  return map
})

const dates = computed(() => {
  const set = new Set<string>()
  history.value.forEach(h => set.add(h.date))
  return [...set].sort()
})

const chartData = computed(() => {
  const labels = dates.value.map(d => {
    const dt = new Date(d)
    return `${dt.getDate().toString().padStart(2,'0')}.${(dt.getMonth()+1).toString().padStart(2,'0')}.${dt.getFullYear()}`
  })

  const colors: Record<string, string> = {
    'Yandex.ru': '#f59e0b',
    'Google.ru': '#3b82f6',
    'Mail.ru': '#8b5cf6',
    'Rambler': '#10b981',
  }

  const datasets = [...series.value.entries()].map(([key, pts]) => {
    const engine = key.split(' - ')[0]
    const color = colors[engine] ?? '#6b7280'
    const dataMap = new Map(pts.map(p => [p.date, p.position]))
    return {
      label: key,
      data: dates.value.map(d => dataMap.get(d) ?? null),
      borderColor: color,
      backgroundColor: color + '22',
      pointBackgroundColor: color,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.2,
      borderWidth: 2,
      spanGaps: false,
    }
  })

  return { labels, datasets }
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
      reverse: true,
      min: 1,
      grid: { color: '#f3f4f6' },
      ticks: { font: { size: 10, family: 'PT Sans' }, color: '#9ca3af', stepSize: 1 },
    },
  },
}))

// Landing pages (derived from history)
const landingPages = computed(() => {
  if (!props.phrase) return []
  return props.phrase.positions
    .filter(p => p.url)
    .map(p => ({ engine: p.engine, region: p.region, url: p.url, position: p.position }))
})
</script>

<template>
  <Teleport to="body">
    <div v-if="phrase" class="modal-overlay" @click.self="emit('close')">
      <div class="modal-box">
        <!-- Header -->
        <div class="modal-header">
          <span class="text-sm font-semibold text-gray-700">Статистика фразы</span>
          <button class="text-gray-500 hover:text-gray-800 text-lg leading-none" @click="emit('close')">✕</button>
        </div>

        <!-- Tabs -->
        <div class="flex items-center gap-1 px-4 pt-3">
          <button :class="tab === 'history' ? 'seo-tab-active' : 'seo-tab-inactive'" @click="tab = 'history'">
            История проверок
          </button>
          <button :class="tab === 'landing' ? 'seo-tab-active' : 'seo-tab-inactive'" @click="tab = 'landing'">
            Посадочные страницы
          </button>
        </div>

        <!-- Content -->
        <div class="p-4">
          <!-- History tab -->
          <template v-if="tab === 'history'">
            <div class="flex items-center justify-between mb-3">
              <div class="text-xs text-gray-600">
                Фраза: <span class="font-bold text-gray-900">{{ phrase.text }}</span>
              </div>
              <button class="seo-btn seo-btn-secondary">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
                  <polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
                </svg>
                Сохранить
              </button>
            </div>

            <div class="relative border border-gray-200 rounded" style="height: 320px;">
              <div v-if="loading" class="absolute inset-0 flex items-center justify-center bg-white/70 z-10">
                <div class="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <Line v-if="!loading && history.length" :data="chartData" :options="chartOptions" class="p-2" />
              <div v-else-if="!loading" class="flex items-center justify-center h-full text-xs text-gray-400">
                Нет данных для отображения
              </div>
            </div>
          </template>

          <!-- Landing pages tab -->
          <template v-else>
            <div class="text-xs text-gray-600 mb-3">
              Фраза: <span class="font-bold text-gray-900">{{ phrase.text }}</span>
            </div>
            <table class="seo-table">
              <thead>
                <tr>
                  <th>Поисковая система</th>
                  <th>Регион</th>
                  <th>Позиция</th>
                  <th>URL</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(lp, i) in landingPages" :key="i">
                  <td>{{ lp.engine }}</td>
                  <td>{{ lp.region }}</td>
                  <td class="text-center font-bold">{{ lp.position ?? '—' }}</td>
                  <td>
                    <a :href="'https://' + lp.url" target="_blank" class="text-blue-600 hover:underline text-xs">
                      {{ lp.url }}
                    </a>
                  </td>
                </tr>
                <tr v-if="!landingPages.length">
                  <td colspan="4" class="text-center text-gray-400 py-4">Нет данных</td>
                </tr>
              </tbody>
            </table>
          </template>
        </div>

        <!-- Footer -->
        <div class="flex justify-end px-4 pb-4">
          <button class="seo-btn seo-btn-primary px-6 py-1.5" @click="emit('close')">Закрыть</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
