<script setup>
import { computed, ref } from 'vue'
import SurfacePanel from '../../components/SurfacePanel.vue'
import TouchButton from '../../components/TouchButton.vue'
import ChoiceGroup from '../../components/ChoiceGroup.vue'
import FeedbackMessage from '../../components/FeedbackMessage.vue'
import ProgressMeter from '../../components/ProgressMeter.vue'
import { bank, topics } from './data.js'

const view = ref('menu')
const topic = ref('all')
const mode = ref('practice')
const tasks = ref([])
const index = ref(0)
const selected = ref(null)
const checked = ref(false)
const score = ref(0)
const mistakes = ref(new Map())
const current = computed(() => tasks.value[index.value])
const options = computed(() => current.value?.order.map(position => ({ label: current.value.options[position], value: position })) || [])
const isCorrect = computed(() => selected.value === current.value?.correct)
function shuffle(values) {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
function prepare(question) { return { ...question, order: shuffle(question.options.map((_, i) => i)) } }
function start(nextMode) {
  let questions
  if (nextMode === 'exam') {
    const regular = shuffle(bank.questions).slice(0, 10)
    const contexts = shuffle(bank.contexts).slice(0, 2)
    questions = [...regular, ...contexts.flatMap((context, contextIndex) => context.questions.map(([q, options, correct, explanation], questionIndex) => ({
      id: `context-${bank.contexts.indexOf(context)}-${questionIndex}`,
      section: 0, q, options, correct, explanation, context: context.text, ctxTitle: context.title,
    })))]
  } else if (nextMode === 'mistakes') questions = shuffle([...mistakes.value.values()])
  else questions = shuffle(bank.questions.filter(question => topic.value === 'all' || question.section === Number(topic.value)))
  if (!questions.length) return
  mode.value = nextMode
  tasks.value = questions.map(prepare)
  index.value = 0
  selected.value = null
  checked.value = false
  score.value = 0
  view.value = 'play'
}
function check() {
  if (selected.value === null || checked.value) return
  checked.value = true
  if (isCorrect.value) score.value++
  else mistakes.value = new Map(mistakes.value).set(current.value.id, current.value)
}
function next() {
  if (index.value === tasks.value.length - 1) view.value = 'results'
  else { index.value++; selected.value = null; checked.value = false }
}
</script>

<template>
  <div class="game-layout history-ent">
    <h1>История Казахстана</h1>
    <p>11 класс · ЕНТ-2027. Проверьте знания по истории Казахстана: выберите ответ, проверьте его и прочитайте объяснение. Затем перейдите к следующему вопросу.</p>
    <SurfacePanel v-if="view === 'menu'" class="game-layout">
      <h2>Выберите режим</h2>
      <div class="action-row">
        <TouchButton @click="start('practice')">Тренировка по теме</TouchButton>
        <TouchButton variant="secondary" @click="start('exam')">Пробный ЕНТ · 20 заданий</TouchButton>
        <TouchButton variant="secondary" :disabled="!mistakes.size" @click="start('mistakes')">Повторить ошибки</TouchButton>
      </div>
      <p>Полный вариант: 10 отдельных вопросов + 2 исторических контекста по 5 вопросов. Вопросы авторские, не являются официальным банком НЦТ.</p>
      <label for="history-topic">Тема:</label>
      <select id="history-topic" v-model="topic">
        <option value="all">Все темы</option>
        <option v-for="(name, number) in topics.slice(1)" :key="number" :value="String(number + 1)">{{ name }}</option>
      </select>
      <p v-if="!mistakes.size">Ошибки появятся здесь после прохождения вопросов.</p>
    </SurfacePanel>
    <SurfacePanel v-else-if="view === 'play'" class="game-layout">
      <p>Вопрос {{ index + 1 }} из {{ tasks.length }} · Верно: {{ score }} · {{ mode === 'exam' ? 'Пробный ЕНТ' : mode === 'mistakes' ? 'Ошибки' : 'Тренировка' }}</p>
      <ProgressMeter :current="index" :total="tasks.length" label="Выполнено" />
      <p>{{ current.section ? topics[current.section] : 'Контекстный блок' }}</p>
      <div v-if="current.context" class="history-context"><strong>{{ current.ctxTitle }}</strong><p>{{ current.context }}</p></div>
      <h2>{{ current.q }}</h2>
      <ChoiceGroup :options="options" :selected="selected" :disabled="checked" :label="current.q" @select="selected = $event" />
      <FeedbackMessage v-if="checked" :kind="isCorrect ? 'success' : 'error'" :title="isCorrect ? 'Верно!' : 'Неверно.'">
        <p>Правильный ответ: {{ current.options[current.correct] }}. {{ current.explanation }}</p>
      </FeedbackMessage>
      <div class="action-row">
        <TouchButton v-if="!checked" :disabled="selected === null" @click="check">Проверить</TouchButton>
        <TouchButton v-else @click="next">{{ index === tasks.length - 1 ? 'Посмотреть результат' : 'Дальше' }}</TouchButton>
        <TouchButton variant="secondary" @click="view = 'menu'">К выбору режима</TouchButton>
      </div>
    </SurfacePanel>
    <SurfacePanel v-else class="game-layout">
      <h2>Результат: {{ score }} из {{ tasks.length }} ({{ Math.round(score / tasks.length * 100) }}%)</h2>
      <p v-if="mode === 'exam'">{{ score >= 5 ? 'Порог 5 баллов достигнут.' : 'Порог 5 баллов пока не достигнут.' }}</p>
      <p v-else>Практика завершена.</p>
      <p>Вернитесь к теме, которая вызвала ошибки, и попробуйте снова.</p>
      <TouchButton @click="view = 'menu'">К выбору режима</TouchButton>
    </SurfacePanel>
  </div>
</template>

<style scoped>
.history-ent { max-width: 1440px; }
.history-context { padding: 16px; border-left: 4px solid var(--color-accent, #2385c6); background: var(--color-surface-muted, #f2f6fb); border-radius: 8px; }
select { min-height: 56px; margin-left: 12px; font: inherit; }
</style>
