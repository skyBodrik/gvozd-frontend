<script setup lang="ts">
import type { Project } from '@/types'

const props = defineProps<{ project: Project; active?: boolean }>()
const emit = defineEmits<{ (e: 'select', id: number): void }>()

const freqLabel: Record<string, string> = {
  daily: 'Каждый день',
  weekly: 'Еженедельно',
  on_demand: 'По требованию',
}
</script>

<template>
  <div
    class="seo-panel flex items-stretch cursor-pointer transition-shadow hover:shadow-md"
    :class="active ? 'ring-2 ring-blue-400' : ''"
    @click="emit('select', project.id)"
  >
    <!-- Status badge -->
    <div class="flex flex-col items-center justify-center px-4 py-3 border-r border-gray-200 shrink-0 gap-1">
      <div class="badge-active">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#78350f" stroke-width="3">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>
      <span class="text-[11px] text-amber-700 font-semibold">Активен</span>
    </div>

    <!-- Main info -->
    <div class="flex-1 px-4 py-3 text-xs">
      <div class="font-bold text-sm text-gray-800 mb-1">{{ project.name }}</div>
      <div class="text-gray-600 space-y-0.5">
        <div>Дата создания: <span class="text-gray-800">{{ project.createdAt }}</span></div>
        <div>Частота проверок: <span class="text-gray-800">{{ freqLabel[project.checkFrequency] }}</span></div>
        <div>Актуальность проверки: <span class="text-gray-800">{{ project.lastCheckedAt || '—' }}</span></div>
      </div>
    </div>

    <!-- Phrase stats -->
    <div class="px-4 py-3 border-l border-gray-200 text-xs space-y-0.5 shrink-0">
      <div>Всего фраз: <span class="font-bold text-gray-800">{{ project.totalPhrases }}</span></div>
      <div>Улучшение позиций: <span class="font-bold text-green-600">{{ project.improvedPositions }}</span></div>
      <div>Ухудшение позиций: <span class="font-bold text-red-500">{{ project.worsenedPositions }}</span></div>
    </div>

    <!-- Visibility stats -->
    <div class="px-4 py-3 border-l border-gray-200 text-xs space-y-0.5 shrink-0 text-right">
      <div>Видимость: <span class="font-bold text-gray-800">{{ project.visibility }}%</span></div>
      <div>Топ-3: <span class="font-bold text-gray-800">{{ project.top3 }} ({{ Math.round(project.top3/project.totalPhrases*100) }}%)</span></div>
      <div>Топ-10: <span class="font-bold text-gray-800">{{ project.top10 }} ({{ Math.round(project.top10/project.totalPhrases*100) }}%)</span></div>
    </div>
  </div>
</template>
