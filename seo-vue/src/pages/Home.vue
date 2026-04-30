<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import type { Project, Group } from '@/types'
import { api } from '@/api'
import ProjectCard from '@/components/ProjectCard.vue'
import OverallStatsChart from '@/components/OverallStatsChart.vue'
import GroupPhrasesTable from '@/components/GroupPhrasesTable.vue'

const projects = ref<Project[]>([])
const groups = ref<Group[]>([])
const selectedProjectId = ref<number | null>(null)
const selectedGroup = ref<Group | null>(null)
const loadingProjects = ref(false)
const loadingGroups = ref(false)

onMounted(async () => {
  loadingProjects.value = true
  projects.value = await api.getProjects()
  loadingProjects.value = false
  if (projects.value.length) {
    selectProject(projects.value[0].id)
  }
})

async function selectProject(id: number) {
  selectedProjectId.value = id
  selectedGroup.value = null
  loadingGroups.value = true
  groups.value = await api.getGroups(id)
  loadingGroups.value = false
  if (groups.value.length) {
    selectedGroup.value = groups.value[0]
  }
}
</script>

<template>
  <div class="max-w-[1280px] mx-auto px-3 py-3 space-y-3">
    <!-- Project cards -->
    <div class="space-y-2">
      <div v-if="loadingProjects" class="flex items-center gap-2 text-xs text-gray-400 py-4">
        <div class="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        Загрузка проектов...
      </div>
      <ProjectCard
        v-for="project in projects"
        :key="project.id"
        :project="project"
        :active="selectedProjectId === project.id"
        @select="selectProject"
      />
    </div>

    <!-- Overall stats chart -->
    <OverallStatsChart v-if="selectedProjectId" :project-id="selectedProjectId" />

    <!-- Groups tabs -->
    <div v-if="groups.length" class="seo-panel">
      <div class="flex items-center gap-1 px-3 py-2 border-b border-gray-200 bg-gray-50 flex-wrap">
        <span class="text-xs text-gray-500 mr-2">Группы:</span>
        <button
          v-for="group in groups"
          :key="group.id"
          :class="selectedGroup?.id === group.id ? 'seo-tab-active' : 'seo-tab-inactive'"
          @click="selectedGroup = group"
        >
          {{ group.name }}
          <span class="ml-1 text-[10px] opacity-70">({{ group.totalPhrases }})</span>
        </button>
      </div>
    </div>

    <!-- Group phrases table -->
    <GroupPhrasesTable v-if="selectedGroup" :group="selectedGroup" />

    <!-- Empty state -->
    <div v-else-if="!loadingGroups && selectedProjectId && !groups.length" class="seo-panel p-8 text-center text-xs text-gray-400">
      В этом проекте нет групп фраз. Добавьте группу через «Менеджер фраз».
    </div>
  </div>
</template>
