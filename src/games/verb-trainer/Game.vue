<script setup>
import { computed, ref, watch } from 'vue'
import SurfacePanel from '../../components/SurfacePanel.vue'
import TouchButton from '../../components/TouchButton.vue'
import { topics } from './data.js'

const storageKey = 'ruslang-verb-trainer-v1'
const modes = [{ id: 'learn', label: 'Обучение' }, { id: 'practice', label: 'Тренировка' }, { id: 'exam', label: 'Экзамен' }]
function initial() { return { topic: topics[0].id, mode: 'learn', sessions: {}, best: {} } }
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (saved && topics.some(t => t.id === saved.topic) && modes.some(m => m.id === saved.mode) && saved.sessions && saved.best) return saved
  } catch { /* Storage may be unavailable. */ }
  return initial()
}
const state = ref(restore())
const selected = ref(null)
const hint = ref(false)
const review = ref(false)
const topic = computed(() => topics.find(t => t.id === state.value.topic) || topics[0])
const key = computed(() => `${state.value.topic}|${state.value.mode}`)
function ensureSession() {
  if (!state.value.sessions[key.value]) state.value.sessions[key.value] = { index: 0, answers: {}, order: topic.value.questions.map((_, i) => i), finished: false, onlyErrors: false }
}
ensureSession()
const session = computed(() => state.value.sessions[key.value])
const questionIndex = computed(() => session.value.order[session.value.index])
const question = computed(() => topic.value.questions[questionIndex.value])
const answered = computed(() => Object.hasOwn(session.value.answers, questionIndex.value))
const choice = computed(() => answered.value ? session.value.answers[questionIndex.value] : selected.value)
const checked = computed(() => state.value.mode !== 'exam' && answered.value)
const correct = computed(() => session.value.order.filter(i => session.value.answers[i] === topic.value.questions[i].a).length)
const answerCount = computed(() => session.value.order.filter(i => Object.hasOwn(session.value.answers, i)).length)
const errors = computed(() => session.value.order.filter(i => session.value.answers[i] !== topic.value.questions[i].a))
watch(state, value => { try { localStorage.setItem(storageKey, JSON.stringify(value)) } catch { /* Continue without persistence. */ } }, { deep: true })
function switchTo(id, mode = state.value.mode) {
  state.value.topic = id; state.value.mode = mode; ensureSession(); selected.value = null; hint.value = false; review.value = false
}
function go(index) {
  if (index < 0 || index >= session.value.order.length) return
  session.value.index = index; selected.value = null; hint.value = false
}
function choose(index) {
  if (checked.value) return
  selected.value = index
  if (state.value.mode === 'exam') session.value.answers[questionIndex.value] = index
}
function finish() {
  if (answerCount.value < session.value.order.length) { go(session.value.order.findIndex(i => !Object.hasOwn(session.value.answers, i))); return }
  session.value.finished = true
  if (!session.value.onlyErrors) state.value.best[topic.value.id] = Math.max(state.value.best[topic.value.id] || 0, correct.value)
}
function next() {
  if (!answered.value && state.value.mode !== 'exam') {
    if (selected.value === null) return
    session.value.answers[questionIndex.value] = selected.value; selected.value = null; return
  }
  if (!answered.value) return
  if (answerCount.value === session.value.order.length) { finish(); return }
  let index = session.value.order.findIndex((i, n) => n > session.value.index && !Object.hasOwn(session.value.answers, i))
  if (index < 0) index = session.value.order.findIndex(i => !Object.hasOwn(session.value.answers, i))
  go(index)
}
function restart(onlyErrors = false) {
  const order = onlyErrors ? [...errors.value] : topic.value.questions.map((_, i) => i)
  if (!order.length) return
  state.value.sessions[key.value] = { index: 0, answers: {}, order, finished: false, onlyErrors }
  selected.value = null; hint.value = false; review.value = false
}
</script>

<template>
  <div class="trainer">
    <header><p>Грамматика · русский язык</p><h1>Глагол · интерактивный тренажёр</h1><p>20 разделов, 400 заданий. Выберите тему и режим, затем отвечайте на вопросы.</p><p>9–11 классы · рекомендация предварительная</p></header>
    <SurfacePanel class="panel">
      <h2>Разделы</h2><p>Пройдено разделов: {{ Object.keys(state.best).length }} из {{ topics.length }}</p>
      <div v-for="group in [...new Set(topics.map(t => t.group))]" :key="group"><h3>{{ group }}</h3><div class="topics"><TouchButton v-for="item in topics.filter(t => t.group === group)" :key="item.id" :variant="state.topic === item.id ? 'primary' : 'secondary'" :aria-pressed="state.topic === item.id" @click="switchTo(item.id)">{{ item.name }} <span v-if="state.best[item.id] !== undefined">· {{ state.best[item.id] }}/20</span></TouchButton></div></div>
    </SurfacePanel>
    <SurfacePanel class="panel">
      <h2>{{ topic.name }}</h2><p>{{ session.onlyErrors ? `Повтор ошибок · ${session.order.length} заданий` : '20 заданий' }}</p>
      <div class="topics" aria-label="Режим"><TouchButton v-for="mode in modes" :key="mode.id" :variant="state.mode === mode.id ? 'primary' : 'secondary'" :aria-pressed="state.mode === mode.id" @click="switchTo(state.topic, mode.id)">{{ mode.label }}</TouchButton></div>
      <details v-if="state.mode !== 'exam'" :open="state.mode === 'learn'" :key="`${state.topic}-${state.mode}`"><summary>Правило и инструкция</summary><p>{{ topic.rule }}</p></details>
      <template v-if="session.finished">
        <h2>Результат: {{ correct }} из {{ session.order.length }}</h2><p>{{ correct === session.order.length ? 'Отлично! Все ответы верны.' : 'Разберите ошибки и попробуйте ещё раз.' }}</p>
        <div class="actions"><TouchButton @click="restart()">Повторить раздел</TouchButton><TouchButton variant="secondary" :disabled="!errors.length" @click="review = !review">{{ review ? 'Скрыть ошибки' : 'Разобрать ошибки' }}</TouchButton><TouchButton variant="secondary" :disabled="!errors.length" @click="restart(true)">Только ошибки</TouchButton><TouchButton v-if="topics.findIndex(t => t.id === state.topic) < topics.length - 1" variant="secondary" @click="switchTo(topics[topics.findIndex(t => t.id === state.topic) + 1].id)">Следующий раздел</TouchButton></div>
        <div v-if="review"><article v-for="i in errors" :key="i" class="error"><h3>{{ topic.questions[i].p }}</h3><p>Ваш ответ: {{ topic.questions[i].options[session.answers[i]] }}</p><p>Правильно: {{ topic.questions[i].options[topic.questions[i].a] }}</p><p>{{ topic.questions[i].why }}</p></article></div>
      </template>
      <template v-else>
        <p class="progress">Задание {{ session.index + 1 }} из {{ session.order.length }} · Отвечено: {{ answerCount }}<span v-if="state.mode !== 'exam'"> · Верно: {{ correct }}</span></p>
        <h2>{{ question.p }}</h2>
        <div class="options"><button v-for="(option, index) in question.options" :key="index" type="button" class="option" :class="{ chosen: choice === index, right: checked && index === question.a, wrong: checked && choice === index && index !== question.a }" :disabled="checked" :aria-pressed="choice === index" @click="choose(index)">{{ option }}<span v-if="checked && index === question.a"> · верно</span><span v-else-if="checked && choice === index"> · ваш ответ</span></button></div>
        <div v-if="checked" class="feedback" role="status"><strong>{{ choice === question.a ? 'Верно!' : `Есть ошибка. Правильный ответ: ${question.options[question.a]}` }}</strong><p>{{ question.why }}</p></div>
        <div v-else-if="hint && state.mode === 'learn'" class="feedback" role="status"><strong>Подсказка</strong><p>{{ topic.rule }}</p></div>
        <div class="actions"><TouchButton variant="secondary" :disabled="session.index === 0" @click="go(session.index - 1)">Назад</TouchButton><TouchButton v-if="state.mode === 'learn' && !checked" variant="secondary" @click="hint = !hint">Подсказка</TouchButton><TouchButton variant="secondary" @click="restart()">Начать заново</TouchButton><TouchButton :disabled="choice === null" @click="next">{{ state.mode === 'exam' ? 'Далее' : checked ? answerCount === session.order.length ? 'Результат' : 'Далее' : 'Проверить' }}</TouchButton></div>
        <div class="dots"><button v-for="(i, index) in session.order" :key="index" type="button" :class="{ current: index === session.index }" :aria-label="`Задание ${index + 1}`" @click="go(index)">{{ index + 1 }}{{ Object.hasOwn(session.answers, i) ? ' ✓' : '' }}</button></div>
      </template>
    </SurfacePanel>
  </div>
</template>

<style scoped>
.trainer,.panel{display:grid;gap:16px}.trainer{max-width:1440px;margin:auto}.trainer header h1{margin:.2em 0}.trainer header p{margin:.3em 0}.topics,.actions,.dots{display:flex;flex-wrap:wrap;gap:10px}.options{display:grid;gap:12px}.option{min-height:64px;padding:16px;text-align:left;font:inherit;border:2px solid var(--color-border);border-radius:12px;background:white;cursor:pointer}.option:focus-visible,.dots button:focus-visible{outline:3px solid var(--color-primary)}.option.chosen{border-color:var(--color-primary)}.option.right{border-color:green}.option.wrong{border-color:#a22}.option:disabled{cursor:default;opacity:1}.feedback,.error{padding:16px;border:1px solid var(--color-border);border-radius:12px}.dots button{min-width:48px;min-height:48px;border:1px solid var(--color-border);border-radius:8px;background:white;font:inherit}.dots button.current{border:2px solid var(--color-primary);font-weight:bold}details{padding:12px;border:1px solid var(--color-border);border-radius:12px}summary{min-height:48px;cursor:pointer;font-weight:bold}
</style>
