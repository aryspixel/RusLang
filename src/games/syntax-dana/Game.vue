<script setup>
import { computed, reactive, ref } from 'vue'
import SurfacePanel from '../../components/SurfacePanel.vue'
import TouchButton from '../../components/TouchButton.vue'
import ChoiceGroup from '../../components/ChoiceGroup.vue'
import FeedbackMessage from '../../components/FeedbackMessage.vue'
import ProgressMeter from '../../components/ProgressMeter.vue'
import { blocks } from './data.js'

const active = ref(0)
const states = reactive(blocks.map(() => ({ index: 0, answers: {}, checked: {}, finished: false })))
const block = computed(() => blocks[active.value])
const state = computed(() => states[active.value])
const task = computed(() => block.value.items[state.value.index])
const answer = computed(() => state.value.answers[state.value.index])
const checked = computed(() => !!state.value.checked[state.value.index])
const score = computed(() => block.value.items.reduce((count, item, index) => count + (state.value.checked[index] && state.value.answers[index] === item.answer ? 1 : 0), 0))
const options = computed(() => task.value.options.map((label, value) => ({ label, value })))

function choose(value) {
  if (!checked.value) state.value.answers[state.value.index] = value
}
function check() {
  if (answer.value !== undefined) state.value.checked[state.value.index] = true
}
function next() {
  if (!checked.value) return
  if (state.value.index + 1 === block.value.items.length) state.value.finished = true
  else state.value.index++
}
function replay() {
  states[active.value] = { index: 0, answers: {}, checked: {}, finished: false }
}
</script>

<template>
  <div class="game-layout syntax-game">
    <h1>Синтаксис с Даной и Арманом</h1>
    <p>Разбираемся в предложении: главные и второстепенные члены, пунктуация. История «Пропавшая флешка».</p>
    <nav class="syntax-blocks" aria-label="Блоки тренажёра">
      <TouchButton v-for="(entry, index) in blocks" :key="entry.id" :variant="active === index ? 'primary' : 'secondary'" :aria-current="active === index ? 'step' : undefined" @click="active = index">{{ entry.title }}</TouchButton>
    </nav>
    <SurfacePanel class="game-layout">
      <template v-if="state.finished">
        <h2>{{ block.title }}: результат</h2>
        <p>Верно: {{ score }} из {{ block.items.length }}.</p>
        <div class="action-row"><TouchButton @click="replay">Начать заново</TouchButton></div>
        <h3>Разбор заданий</h3>
        <article v-for="(entry, index) in block.items" :key="index" class="syntax-review">
          <h4>{{ index + 1 }}. {{ entry.prompt }}</h4>
          <p>{{ state.answers[index] === entry.answer ? '✓ Верно' : '✕ Неверно' }}. Ваш ответ: {{ entry.options[state.answers[index]] }}</p>
          <p>Правильный ответ: {{ entry.options[entry.answer] }}. {{ entry.explanation }}</p>
        </article>
      </template>
      <template v-else>
        <ProgressMeter :current="Object.keys(state.checked).length" :total="block.items.length" label="Проверено" />
        <details class="syntax-note"><summary>Памятка к блоку</summary><p>{{ block.hint }}</p><p lang="kk">{{ block.kz }}</p></details>
        <p>Задание {{ state.index + 1 }} из {{ block.items.length }}</p>
        <h2>{{ task.prompt }}</h2>
        <p>Выберите один ответ и проверьте его.</p>
        <ChoiceGroup :options="options" :selected="answer" :disabled="checked" :label="task.prompt" @select="choose" />
        <FeedbackMessage v-if="checked" :kind="answer === task.answer ? 'success' : 'error'" :title="answer === task.answer ? 'Верно!' : 'Пока неверно'">
          <p>Правильный ответ: {{ task.options[task.answer] }}.</p><p>{{ task.explanation }}</p>
        </FeedbackMessage>
        <div class="action-row">
          <TouchButton v-if="!checked" :disabled="answer === undefined" @click="check">Проверить</TouchButton>
          <TouchButton v-else @click="next">{{ state.index + 1 === block.items.length ? 'Посмотреть результат' : 'Дальше' }}</TouchButton>
        </div>
      </template>
    </SurfacePanel>
  </div>
</template>

<style scoped>
.syntax-game { max-width: 1440px; }
.syntax-blocks { display: flex; flex-wrap: wrap; gap: 12px; }
.syntax-note, .syntax-review { padding: 16px; border: 1px solid var(--color-border, #cdd8df); border-radius: 12px; }
.syntax-review { margin-top: 12px; }
.syntax-review h4 { margin: 0; }
.syntax-note summary { cursor: pointer; }
</style>
