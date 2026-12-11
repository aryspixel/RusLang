<script setup>
import { computed, reactive, ref } from 'vue'
import SurfacePanel from '../../components/SurfacePanel.vue'
import TouchButton from '../../components/TouchButton.vue'
import ChoiceGroup from '../../components/ChoiceGroup.vue'
import FeedbackMessage from '../../components/FeedbackMessage.vue'
import ProgressMeter from '../../components/ProgressMeter.vue'
import { sourceData } from './data.js'

const blocks = sourceData.map(([title, hint, ...rows]) => ({ title, hint, items: rows.map(([prompt, ...rest]) => ({ prompt, options: rest.slice(0, -2), answer: rest.at(-2), explanation: rest.at(-1) })) }))
const active = ref(0)
const states = reactive(blocks.map(() => ({ index: 0, answers: {}, checked: {}, finished: false })))
const mistakes = reactive(new Set())
const review = ref(false)
const reviewQueue = ref([])
const reviewState = reactive({ index: 0, answers: {}, checked: {}, finished: false })
const state = computed(() => review.value ? reviewState : states[active.value])
const items = computed(() => review.value ? reviewQueue.value.map(([b, i]) => blocks[b].items[i]) : blocks[active.value].items)
const task = computed(() => items.value[state.value.index])
const answer = computed(() => state.value.answers[state.value.index])
const checked = computed(() => !!state.value.checked[state.value.index])
const score = computed(() => items.value.reduce((sum, item, i) => sum + (state.value.checked[i] && state.value.answers[i] === item.answer ? 1 : 0), 0))
const options = computed(() => task.value.options.map((label, value) => ({ label, value })))
function selectBlock(index) { active.value = index; review.value = false }
function choose(value) { if (!checked.value) state.value.answers[state.value.index] = value }
function check() {
  if (answer.value === undefined) return
  state.value.checked[state.value.index] = true
  const [b, i] = review.value ? reviewQueue.value[state.value.index] : [active.value, state.value.index]
  const key = `${b}:${i}`
  if (answer.value === task.value.answer) mistakes.delete(key)
  else mistakes.add(key)
}
function next() {
  if (!checked.value) return
  if (state.value.index + 1 === items.value.length) state.value.finished = true
  else state.value.index++
}
function replay() {
  if (review.value) Object.assign(reviewState, { index: 0, answers: {}, checked: {}, finished: false })
  else states[active.value] = { index: 0, answers: {}, checked: {}, finished: false }
}
function repeatMistakes() {
  if (!mistakes.size) return
  reviewQueue.value = [...mistakes].map(key => key.split(':').map(Number))
  Object.assign(reviewState, { index: 0, answers: {}, checked: {}, finished: false })
  review.value = true
}
function resetAll() {
  states.forEach((_, i) => { states[i] = { index: 0, answers: {}, checked: {}, finished: false } })
  mistakes.clear(); review.value = false; active.value = 0
}
</script>

<template>
  <div class="game-layout sentence-game">
    <h1>Полные и неполные предложения</h1>
    <p>Интерактивный тренажёр · от простого к сложному. Выберите раздел, затем отвечайте на вопросы.</p>
    <SurfacePanel>
      <details><summary>Памятка</summary>
        <p>В полном предложении названы необходимые члены. В неполном один или несколько членов пропущены: восстановить их помогает контекст или ситуация.</p>
        <p><strong>Виды:</strong> контекстуальные — пропуск понятен из текста; диалогические — из реплики; ситуативные — из обстановки. В эллиптических предложениях действие понятно по смыслу: «Ребята — к реке». В некоторых учебниках их выделяют отдельно.</p>
        <p><strong>Внимание:</strong> «Вечереет» — полное односоставное безличное предложение. Подлежащее ему не требуется. Тире на месте пропуска ставится не всегда.</p>
      </details>
    </SurfacePanel>
    <nav class="sentence-nav" aria-label="Разделы тренажёра">
      <TouchButton v-for="(block, i) in blocks" :key="i" :variant="!review && active === i ? 'primary' : 'secondary'" :aria-current="!review && active === i ? 'step' : undefined" @click="selectBlock(i)">{{ block.title }}</TouchButton>
    </nav>
    <div class="action-row"><TouchButton variant="secondary" :disabled="!mistakes.size" @click="repeatMistakes">Повторить ошибки</TouchButton><TouchButton variant="secondary" @click="resetAll">Начать заново</TouchButton></div>
    <SurfacePanel class="game-layout">
      <template v-if="state.finished">
        <h2>{{ review ? 'Повтор ошибок' : blocks[active].title }}: результат</h2>
        <p>Верно: {{ score }} из {{ items.length }}.</p>
        <TouchButton @click="replay">Повторить раздел</TouchButton>
      </template>
      <template v-else>
        <ProgressMeter :current="Object.keys(state.checked).length" :total="items.length" label="Проверено" />
        <p>{{ review ? 'Повтор ошибок' : blocks[active].hint }}</p>
        <p>Задание {{ state.index + 1 }} из {{ items.length }}</p>
        <h2>{{ task.prompt }}</h2>
        <p>Выберите один ответ и проверьте его.</p>
        <ChoiceGroup :options="options" :selected="answer" :disabled="checked" :label="task.prompt" @select="choose" />
        <FeedbackMessage v-if="checked" :kind="answer === task.answer ? 'success' : 'error'" :title="answer === task.answer ? 'Верно!' : 'Пока неверно'">
          <p>Правильный ответ: {{ task.options[task.answer] }}. {{ task.explanation }}</p>
        </FeedbackMessage>
        <div class="action-row"><TouchButton v-if="!checked" :disabled="answer === undefined" @click="check">Проверить</TouchButton><TouchButton v-else @click="next">{{ state.index + 1 === items.length ? 'Посмотреть результат' : 'Дальше' }}</TouchButton></div>
      </template>
    </SurfacePanel>
  </div>
</template>

<style scoped>
.sentence-game { max-width: 1440px; }
.sentence-nav { display: flex; flex-wrap: wrap; gap: 12px; }
details { line-height: 1.6; }
summary { cursor: pointer; font-weight: 700; }
</style>
