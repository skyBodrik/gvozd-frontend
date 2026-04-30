import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/pages/Home.vue'
import NewProject from '@/pages/NewProject.vue'

const routes = [
  { path: '/', component: Home, meta: { title: 'Анализ — SEO Tracker' } },
  { path: '/new-project', component: NewProject, meta: { title: 'Новый проект — SEO Tracker' } },
  // Stub routes for nav items
  { path: '/export', component: Home, meta: { title: 'Данные в файл' } },
  { path: '/checks', component: Home, meta: { title: 'Проверки' } },
  { path: '/run-check', component: Home, meta: { title: 'Запустить проверку' } },
  { path: '/new-group', component: Home, meta: { title: 'Новая группа' } },
  { path: '/reports', component: Home, meta: { title: 'Отчёты' } },
  { path: '/access', component: Home, meta: { title: 'Доступ' } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.afterEach((to) => {
  document.title = (to.meta.title as string) ?? 'SEO Tracker'
})

export default router
