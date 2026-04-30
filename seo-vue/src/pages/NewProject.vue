<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { NewProjectForm, SearchEngine, SelectedSearchEngine } from '@/types'
import { api } from '@/api'

const router = useRouter()

const sections = ref<string[]>([])
const searchEngines = ref<SearchEngine[]>([])
const saving = ref(false)
const saved = ref(false)

const form = reactive<NewProjectForm>({
  section: 'Основной раздел',
  name: '',
  checkFrequency: 'weekly',
  checkDays: [2],
  checkTime: '14:00',
  groupName: 'Основная',
  domain: '',
  additionalDomains: '',
  phrases: '',
  searchEngines: [],
})

const engineRegions = reactive<Record<string, string>>({})
const engineDomains = reactive<Record<string, string>>({})

onMounted(async () => {
  sections.value = await api.getSections()
  searchEngines.value = await api.getSearchEngines()
})

const dayNames = ['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС']

function toggleDay(day: number) {
  const idx = form.checkDays.indexOf(day)
  if (idx >= 0) form.checkDays.splice(idx, 1)
  else form.checkDays.push(day)
}

function addEngine(engineId: string) {
  const region = engineRegions[engineId]
  const domain = engineDomains[engineId] || ''
  if (!region) return
  const eng = searchEngines.value.find(e => e.id === engineId)
  if (!eng) return
  // Avoid duplicates
  const exists = form.searchEngines.find(s => s.engine === eng.name && s.region === region)
  if (exists) return
  form.searchEngines.push({ engine: eng.name, region, domain })
  engineRegions[engineId] = ''
}

function removeEngine(idx: number) {
  form.searchEngines.splice(idx, 1)
}

async function submit() {
  if (!form.name || !form.domain) return
  saving.value = true
  await api.createProject({
    name: form.name,
    section: form.section,
    domain: form.domain,
    checkFrequency: form.checkFrequency,
    checkDays: [...form.checkDays],
    checkTime: form.checkTime,
  })
  saving.value = false
  saved.value = true
  setTimeout(() => router.push('/'), 1200)
}
</script>

<template>
  <div class="max-w-[860px] mx-auto px-3 py-4">
    <!-- Page header -->
    <div class="seo-panel mb-4">
      <div class="flex items-center justify-between px-4 py-3">
        <h1 class="text-base font-bold text-gray-800">Создание нового проекта</h1>
        <button class="seo-btn seo-btn-secondary" @click="router.push('/')">
          Открыть список проектов
        </button>
      </div>
    </div>

    <form @submit.prevent="submit" class="space-y-4">
      <!-- ---- Project settings ---- -->
      <div class="seo-panel">
        <div class="seo-panel-header text-green-700">Настройки проекта</div>
        <div class="p-4 space-y-3">
          <!-- Section -->
          <div class="flex items-center gap-3">
            <label class="text-xs text-gray-600 w-36 text-right shrink-0">Раздел:</label>
            <div class="flex items-center gap-2">
              <select v-model="form.section" class="seo-select">
                <option v-for="s in sections" :key="s" :value="s">{{ s }}</option>
              </select>
              <button type="button" class="text-xs text-blue-600 hover:underline">Редактировать разделы</button>
            </div>
          </div>

          <!-- Name -->
          <div class="flex items-center gap-3">
            <label class="text-xs text-gray-600 w-36 text-right shrink-0">Название проекта:</label>
            <input
              v-model="form.name"
              type="text"
              class="seo-input w-64"
              required
              placeholder="Введите название..."
            />
          </div>

          <!-- Frequency -->
          <div class="flex items-start gap-3">
            <label class="text-xs text-gray-600 w-36 text-right shrink-0 pt-1">Частота проверок:</label>
            <div class="space-y-1">
              <label class="flex items-center gap-2 text-xs cursor-pointer">
                <input type="radio" v-model="form.checkFrequency" value="daily" class="cursor-pointer" />
                Каждый день
              </label>
              <label class="flex items-center gap-2 text-xs cursor-pointer">
                <input type="radio" v-model="form.checkFrequency" value="weekly" class="cursor-pointer" />
                Еженедельно
              </label>
              <label class="flex items-center gap-2 text-xs cursor-pointer">
                <input type="radio" v-model="form.checkFrequency" value="on_demand" class="cursor-pointer" />
                Только по требованию
              </label>
            </div>
          </div>

          <!-- Check days -->
          <div class="flex items-start gap-3">
            <label class="text-xs text-gray-600 w-36 text-right shrink-0 pt-1">Дни проверки:</label>
            <div>
              <div class="flex gap-1 mb-1">
                <span
                  v-for="(name, i) in dayNames"
                  :key="i"
                  class="text-[11px] w-7 text-center font-semibold"
                  :class="form.checkDays.includes(i) ? 'text-blue-700' : 'text-gray-500'"
                >{{ name }}</span>
              </div>
              <div class="flex gap-1">
                <input
                  v-for="(name, i) in dayNames"
                  :key="i"
                  type="checkbox"
                  :checked="form.checkDays.includes(i)"
                  class="w-7 cursor-pointer"
                  @change="toggleDay(i)"
                />
              </div>
            </div>
          </div>

          <!-- Time -->
          <div class="flex items-center gap-3">
            <label class="text-xs text-gray-600 w-36 text-right shrink-0">Время запуска:</label>
            <div class="flex items-center gap-2">
              <select v-model="form.checkTime" class="seo-select">
                <option v-for="h in Array.from({length:24},(_,i)=>i)" :key="h" :value="`${h.toString().padStart(2,'0')}:00`">
                  {{ h.toString().padStart(2,'0') }}:00
                </option>
              </select>
              <span class="text-xs text-gray-400">По московскому времени (UTC+3)</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ---- Group settings ---- -->
      <div class="seo-panel">
        <div class="seo-panel-header text-green-700">Настройки группы</div>
        <div class="p-4 space-y-3">
          <!-- Info box -->
          <div class="info-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="shrink-0 mt-0.5">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <div>
              В проекте может быть множество групп с разным набором доменов, фраз и поисковых систем.<br>
              На этапе создания проекта добавляется только одна группа, другие группы добавляются в уже существующий проект.
            </div>
          </div>

          <!-- Group name -->
          <div class="flex items-center gap-3">
            <label class="text-xs text-gray-600 w-36 text-right shrink-0">Название группы:</label>
            <input v-model="form.groupName" type="text" class="seo-input w-48" />
          </div>

          <!-- Domain -->
          <div class="flex items-center gap-3">
            <label class="text-xs text-gray-600 w-36 text-right shrink-0">Основной домен сайта:</label>
            <input v-model="form.domain" type="text" class="seo-input w-64" placeholder="example.ru" required />
          </div>

          <!-- Additional domains -->
          <div class="flex items-start gap-3">
            <label class="text-xs text-gray-600 w-36 text-right shrink-0 pt-1">
              Дополнительные домены:
              <div class="text-[10px] text-gray-400 font-normal mt-1">
                Если сайт размещается на нескольких доменах, укажите каждый с новой строки.
              </div>
            </label>
            <textarea
              v-model="form.additionalDomains"
              class="seo-input w-64 h-20 resize-y"
              placeholder="www.example.ru&#10;m.example.ru"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- ---- Phrases ---- -->
      <div class="seo-panel">
        <div class="seo-panel-header text-green-700">Фразы для группы</div>
        <div class="p-4 space-y-3">
          <div class="info-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="shrink-0 mt-0.5">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span>Каждая поисковая фраза указывается с новой строки.</span>
          </div>
          <div class="flex items-start gap-3">
            <label class="text-xs text-gray-600 w-36 text-right shrink-0 pt-1">Список поисковых фраз:</label>
            <textarea
              v-model="form.phrases"
              class="seo-input w-full max-w-lg h-28 resize-y"
              placeholder="замена антифриза бмв&#10;замена антифриза bmw&#10;замена охлаждающей жидкости"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- ---- Search engines ---- -->
      <div class="seo-panel">
        <div class="seo-panel-header text-green-700">Поисковые системы для группы</div>
        <div class="p-4 space-y-3">
          <div class="info-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="shrink-0 mt-0.5">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span>Разные регионы одной поисковой системы проверяются независимо друг от друга.</span>
          </div>

          <!-- Engine rows -->
          <div class="flex items-start gap-3">
            <label class="text-xs text-gray-600 w-36 text-right shrink-0 pt-2">Поисковые системы:</label>
            <div class="space-y-2">
              <div v-for="eng in searchEngines" :key="eng.id" class="flex items-center gap-2">
                <!-- Engine name -->
                <div class="flex items-center gap-1.5 w-24">
                  <div class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                    :class="{
                      'bg-red-500 text-white': eng.id === 'yandex',
                      'bg-blue-500 text-white': eng.id === 'google',
                      'bg-orange-500 text-white': eng.id === 'mail',
                      'bg-purple-500 text-white': eng.id === 'rambler',
                    }"
                  >{{ eng.name[0] }}</div>
                  <span class="text-xs font-semibold text-gray-700">{{ eng.name }}</span>
                </div>

                <!-- Region select -->
                <select v-model="engineRegions[eng.id]" class="seo-select w-40">
                  <option value="">Выберите регион</option>
                  <option v-for="r in eng.regions" :key="r" :value="r">{{ r }}</option>
                </select>

                <!-- Domain -->
                <span class="text-xs text-gray-400">
                  Домен: {{ engineDomains[eng.id] || 'не выбран' }}
                </span>

                <!-- Add button -->
                <button
                  type="button"
                  class="seo-btn seo-btn-primary"
                  :disabled="!engineRegions[eng.id]"
                  @click="addEngine(eng.id)"
                >Добавить</button>
              </div>
            </div>
          </div>

          <!-- Selected engines -->
          <div class="flex items-start gap-3">
            <label class="text-xs text-gray-600 w-36 text-right shrink-0 pt-1">Выбрано для проверки:</label>
            <div class="flex-1 max-w-lg">
              <div
                v-if="!form.searchEngines.length"
                class="border border-red-200 bg-red-50 rounded px-3 py-2 text-xs text-red-500"
              >
                Нет выбранных поисковых систем.
              </div>
              <div v-else class="border border-green-200 bg-green-50 rounded px-3 py-2 space-y-1">
                <div
                  v-for="(se, i) in form.searchEngines"
                  :key="i"
                  class="flex items-center justify-between text-xs"
                >
                  <span class="text-gray-700">
                    <span class="font-semibold">{{ se.engine }}</span> — {{ se.region }}
                    <span v-if="se.domain" class="text-gray-400 ml-1">({{ se.domain }})</span>
                  </span>
                  <button type="button" class="text-red-400 hover:text-red-600 ml-2" @click="removeEngine(i)">✕</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Submit -->
      <div class="flex justify-center pb-4">
        <button
          type="submit"
          class="seo-btn seo-btn-green text-sm px-8 py-2"
          :disabled="saving || saved"
        >
          <template v-if="saving">
            <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Сохранение...
          </template>
          <template v-else-if="saved">
            ✓ Проект создан! Перенаправление...
          </template>
          <template v-else>
            Создать новый проект
          </template>
        </button>
      </div>
    </form>
  </div>
</template>
