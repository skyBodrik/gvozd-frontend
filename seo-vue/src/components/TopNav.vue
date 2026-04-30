<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const navItems = [
  { label: 'анализ',          path: '/' },
]
</script>

<template>
  <header class="bg-[#3a3a3a] text-white flex items-center gap-0 h-8 px-0 select-none">
    <!-- Logo -->
    <div
      class="flex items-center gap-2 px-3 h-full bg-[#2563eb] cursor-pointer shrink-0"
      @click="router.push('/')"
    >
      <span class="text-xs font-bold tracking-wide whitespace-nowrap">SEO Tracker</span>
    </div>

    <!-- Nav items -->
    <nav class="flex items-center h-full">
      <RouterLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="flex items-center h-full px-3 text-xs text-gray-300 hover:bg-[#4a4a4a] hover:text-white transition-colors whitespace-nowrap"
        :class="{ 'bg-[#4a4a4a] text-white': route.path === item.path }"
      >
        {{ item.label }}
      </RouterLink>
    </nav>

    <!-- Right side -->
    <div class="ml-auto flex items-center gap-2 px-3 h-full">
      <button
        class="seo-btn seo-btn-primary text-xs"
        @click="router.push('/new-project')"
      >
        + Новый проект
      </button>
      <button class="flex items-center justify-center w-6 h-6 rounded-full bg-[#4a4a4a] hover:bg-[#5a5a5a] transition-colors">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
        </svg>
      </button>
    </div>
  </header>
</template>
