<script setup>
import { computed, reactive, ref } from 'vue'
import SurfacePanel from '../../components/SurfacePanel.vue'
import TouchButton from '../../components/TouchButton.vue'
import ChoiceGroup from '../../components/ChoiceGroup.vue'
import FeedbackMessage from '../../components/FeedbackMessage.vue'
import ProgressMeter from '../../components/ProgressMeter.vue'
import { groups } from './data.js'

const section = ref(0)
const states = reactive(groups.map((group) => fresh(group.items.map((_, index) => index))))
function fresh(queue) { return { queue, index: 0, selected: null, checked: false, correct: 0, missed: [], finished: false, retry: false } }
const state = computed(() => states[section.value])
const group = computed(() => groups[section.value])
const item = computed(() => group.value.items[state.value.queue[state.value.index]])
const options = computed(() => item.value[1].map(label => ({ label, value: label })))
const prompt = computed(() => section.value === 0 ? 'Найди главное слово' : section.value === 2 ? 'Выбери правильный вариант' : 'Определи вид связи')

function select(value) { if (!state.value.checked) state.value.selected = value }
function check() {
  if (state.value.selected === null || state.value.checked) return
  state.value.checked = true
  if (state.value.selected === item.value[2]) state.value.correct++
  else state.value.missed.push(state.value.queue[state.value.index])
}
function advance() {
  if (state.value.index + 1 === state.value.queue.length) state.value.finished = true
  else { state.value.index++; state.value.selected = null; state.value.checked = false }
}
function skip() {
  if (state.value.checked) return
  state.value.missed.push(state.value.queue[state.value.index])
  advance()
}
function restart(retry = false) {
  const queue = retry ? [...state.value.missed] : group.value.items.map((_, index) => index)
  states[section.value] = { ...fresh(queue), retry }
}
</script>

<template>
  <div class="game-layout phrase-links">
    <h1>Виды связи в словосочетании</h1>
    <p>Согласование, управление и примыкание — шаг за шагом. Выберите раздел, прочитайте памятку и ответьте на вопросы. После каждого ответа появится объяснение. В конце раздела можно повторить ошибки.</p>
    <SurfacePanel>
      <details class="game-help"><summary>Памятка</summary>
        <p><strong>Согласование.</strong> Зависимое слово меняется вместе с главным: <em>новая книга — новой книги</em>.</p>
        <p><strong>Управление.</strong> Главное слово требует определённого падежа: <em>читать книгу, думать о школе</em>.</p>
        <p><strong>Примыкание.</strong> Зависимое слово неизменяемое: <em>говорить тихо, решил уйти</em>.</p>
      </details>
    </SurfacePanel>
    <nav class="game-tabs" aria-label="Разделы тренажёра">
      <TouchButton v-for="(entry, index) in groups" :key="entry.title" :variant="section === index ? 'primary' : 'secondary'" :aria-current="section === index ? 'step' : undefined" @click="section = index">{{ entry.title }}</TouchButton>
    </nav>
    <SurfacePanel class="game-layout">
      <h2>{{ group.title }}</h2>
      <p>{{ group.rule }}</p>
      <template v-if="state.finished">
        <h2>Раздел завершён</h2>
        <p>Верных ответов с первой попытки: <strong>{{ state.correct }} из {{ state.queue.length }}</strong>.</p>
        <div class="action-row">
          <TouchButton @click="restart()">Пройти раздел ещё раз</TouchButton>
          <TouchButton v-if="state.missed.length" variant="secondary" @click="restart(true)">Повторить ошибки ({{ state.missed.length }})</TouchButton>
          <TouchButton v-if="section < groups.length - 1" variant="secondary" @click="section++">Следующий раздел</TouchButton>
        </div>
      </template>
      <template v-else>
        <ProgressMeter :current="state.index" :total="state.queue.length" label="Выполнено" />
        <p>Задание {{ state.index + 1 }} из {{ state.queue.length }}</p>
        <h2>{{ prompt }}</h2>
        <p class="phrase-text">{{ item[0] }}</p>
        <ChoiceGroup :options="options" :selected="state.selected" :disabled="state.checked" :label="prompt + ': ' + item[0]" @select="select" />
        <FeedbackMessage v-if="state.checked" :kind="state.selected === item[2] ? 'success' : 'error'" :title="state.selected === item[2] ? 'Верно!' : 'Пока неверно'">
          <p>Правильный ответ: {{ item[2] }}. {{ item[3] }}</p>
        </FeedbackMessage>
        <div class="action-row">
          <TouchButton v-if="!state.checked" :disabled="state.selected === null" @click="check">Проверить</TouchButton>
          <TouchButton v-if="!state.checked" variant="secondary" @click="skip">Пропустить</TouchButton>
          <TouchButton v-if="state.checked" @click="advance">{{ state.index + 1 === state.queue.length ? 'Посмотреть результат' : 'Дальше' }}</TouchButton>
        </div>
      </template>
    </SurfacePanel>
  </div>
</template>

<style scoped>
.phrase-links { max-width: 1440px; }
.phrase-text { font-size: clamp(24px, 1.8vw, 32px); font-weight: 750; }
</style>
