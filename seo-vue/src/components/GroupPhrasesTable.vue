<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { Group, Phrase } from '@/types'
import { api } from '@/api'
import PhraseStatsModal from './PhraseStatsModal.vue'

const props = defineProps<{ group: Group }>()

const phrases = ref<Phrase[]>([])
const loading = ref(false)
const filterText = ref('')
const pageSize = ref(50)
const currentPage = ref(1)
const selectedPhrase = ref<Phrase | null>(null)

watch(() => props.group.id, async () => {
  loading.value = true
  currentPage.value = 1
  phrases.value = await api.getPhrases(props.group.id)
  loading.value = false
}, { immediate: true })

const filtered = computed(() => {
  if (!filterText.value) return phrases.value
  const q = filterText.value.toLowerCase()
  return phrases.value.filter(p => p.text.toLowerCase().includes(q))
})

const totalPages = computed(() => Math.ceil(filtered.value.length / pageSize.value) || 1)

const paginated = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})

const startRow = computed(() => (currentPage.value - 1) * pageSize.value + 1)
const endRow = computed(() => Math.min(currentPage.value * pageSize.value, filtered.value.length))

// Unique engines from all phrases
const engines = computed(() => {
  const set = new Set<string>()
  phrases.value.forEach(p => p.positions.forEach(pos => set.add(`${pos.engine}\n${pos.region}`)))
  return [...set].map(s => { const [e, r] = s.split('\n'); return { engine: e, region: r } })
})

function posClass(change: number | null) {
  if (change === null || change === 0) return 'pos-same'
  return change > 0 ? 'pos-up' : 'pos-down'
}

function posArrow(change: number | null) {
  if (!change) return ''
  return change > 0 ? '↑' : '↓'
}

function clearFilter() {
  filterText.value = ''
  currentPage.value = 1
}
</script>

<template>
  <div class="seo-panel">
    <!-- Group header -->
    <div class="flex items-center justify-between px-3 py-2 border-b border-gray-200 bg-gray-50">
      <div class="text-xs">
        Группа: <span class="font-bold text-green-700 text-sm">{{ group.name }}</span>
      </div>
      <div class="text-xs text-right text-gray-600">
        Фраз в группе: <span class="font-bold text-gray-800">{{ group.totalPhrases }}</span><br>
        Видимость: <span class="font-bold text-gray-800">{{ group.visibility }}%</span>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="flex items-center gap-2 px-3 py-2 border-b border-gray-200 flex-wrap">
      <!-- Domain -->
      <div class="flex items-center gap-1 border border-gray-300 rounded px-2 py-1 bg-white text-xs text-gray-700">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
          <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
        </svg>
        {{ group.domain }}
      </div>

      <!-- Action buttons -->
      <button class="seo-btn seo-btn-secondary">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
          <line x1="6" y1="20" x2="6" y2="14"/>
        </svg>
        Статистика по фразам
      </button>
      <button class="seo-btn seo-btn-secondary">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
        </svg>
        Менеджер фраз
      </button>
      <button class="seo-btn seo-btn-secondary">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
          <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
        </svg>
        Основной сайт и алиасы
      </button>
      <button class="seo-btn seo-btn-secondary">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        Поисковые системы
      </button>
      <button class="seo-btn seo-btn-amber ml-auto">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 010 14.14M4.93 4.93a10 10 0 000 14.14"/>
        </svg>
        Управление группой
      </button>
    </div>

    <!-- Filter row -->
    <div class="flex items-center gap-2 px-3 py-2 border-b border-gray-200 flex-wrap">
      <select class="seo-select text-xs">
        <option>Фильтр</option>
        <option>По фразе</option>
        <option>По позиции</option>
      </select>

      <div class="flex items-center border border-gray-300 rounded bg-white overflow-hidden flex-1 min-w-[120px] max-w-xs">
        <input
          v-model="filterText"
          type="text"
          placeholder="Фильтр не задан..."
          class="flex-1 px-2 py-1 text-xs outline-none bg-transparent"
          @input="currentPage = 1"
        />
        <button v-if="filterText" class="px-2 text-gray-400 hover:text-gray-700 text-sm" @click="clearFilter">✕</button>
      </div>

      <select v-model="pageSize" class="seo-select text-xs" @change="currentPage = 1">
        <option :value="25">25 строк на странице</option>
        <option :value="50">50 строк на странице</option>
        <option :value="100">100 строк на странице</option>
      </select>

      <!-- Pagination -->
      <div class="flex items-center gap-1 ml-auto text-xs">
        <button class="seo-btn seo-btn-secondary px-2" :disabled="currentPage === 1" @click="currentPage = 1">&lt;&lt;</button>
        <button class="seo-btn seo-btn-secondary px-2" :disabled="currentPage === 1" @click="currentPage--">Назад</button>
        <button class="seo-btn seo-btn-secondary px-2" :disabled="currentPage === totalPages" @click="currentPage++">Далее</button>
        <button class="seo-btn seo-btn-secondary px-2" :disabled="currentPage === totalPages" @click="currentPage = totalPages">&gt;&gt;</button>
      </div>
    </div>

    <!-- Table -->
    <div class="overflow-x-auto">
      <table class="seo-table">
        <thead>
          <tr>
            <th class="w-8 text-center">№ ↕</th>
            <th>Фраза ↕</th>
            <th class="text-center">Запросы<br>Wordstat ↕</th>
            <template v-for="eng in engines" :key="eng.engine + eng.region">
              <th class="text-center">
                {{ eng.engine }}<br>
                <span class="font-normal text-gray-500">{{ eng.region }}</span> ↕
              </th>
            </template>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="3 + engines.length" class="text-center py-6">
              <div class="flex items-center justify-center gap-2 text-gray-400">
                <div class="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                Загрузка...
              </div>
            </td>
          </tr>
          <tr v-else-if="!paginated.length">
            <td :colspan="3 + engines.length" class="text-center py-6 text-gray-400">
              Нет фраз
            </td>
          </tr>
          <tr v-for="(phrase, idx) in paginated" :key="phrase.id">
            <td class="text-center text-gray-500">{{ startRow + idx }}</td>
            <td>
              <button
                class="text-blue-600 hover:underline text-left"
                @click="selectedPhrase = phrase"
              >{{ phrase.text }}</button>
            </td>
            <td class="text-center">{{ phrase.wordstatFrequency }}</td>
            <template v-for="eng in engines" :key="eng.engine + eng.region">
              <td class="text-center">
                <template v-for="pos in phrase.positions.filter(p => p.engine === eng.engine && p.region === eng.region)" :key="pos.engine">
                  <span v-if="pos.position !== null">
                    <span :class="posClass(pos.change)" class="font-bold">{{ pos.position }}</span>
                    <span v-if="pos.change" :class="posClass(pos.change)" class="text-[10px] ml-0.5">
                      {{ posArrow(pos.change) }}{{ Math.abs(pos.change) }}
                    </span>
                    <button
                      v-if="pos.url"
                      class="text-blue-500 hover:text-blue-700 ml-1 text-[10px]"
                      title="Посадочная страница"
                      @click="selectedPhrase = phrase"
                    >...</button>
                  </span>
                  <span v-else class="text-gray-300">0</span>
                </template>
              </td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Footer pagination info -->
    <div class="flex items-center justify-between px-3 py-2 border-t border-gray-200 text-xs text-gray-500">
      <span>Показаны строки {{ startRow }}-{{ endRow }} из {{ filtered.length }}</span>
      <div class="flex items-center gap-1">
        <button class="seo-btn seo-btn-secondary px-2" :disabled="currentPage === 1" @click="currentPage = 1">&lt;&lt;</button>
        <button class="seo-btn seo-btn-secondary px-2" :disabled="currentPage === 1" @click="currentPage--">Назад</button>
        <span class="px-2 py-1 border border-blue-400 bg-blue-50 text-blue-700 rounded text-xs font-bold">{{ currentPage }}</span>
        <button class="seo-btn seo-btn-secondary px-2" :disabled="currentPage === totalPages" @click="currentPage++">Далее</button>
        <button class="seo-btn seo-btn-secondary px-2" :disabled="currentPage === totalPages" @click="currentPage = totalPages">&gt;&gt;</button>
      </div>
    </div>
  </div>

  <!-- Modal -->
  <PhraseStatsModal :phrase="selectedPhrase" @close="selectedPhrase = null" />
</template>
