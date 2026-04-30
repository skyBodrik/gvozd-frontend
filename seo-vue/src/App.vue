<script setup lang="ts">
import TopNav from '@/components/TopNav.vue'
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#e8eaed]">
    <TopNav />
    <main class="flex-1">
      <RouterView />
    </main>
  </div>
</template>
