<script setup>
import { computed, reactive, ref } from 'vue'
import SurfacePanel from '../../components/SurfacePanel.vue'
import TouchButton from '../../components/TouchButton.vue'
import ChoiceGroup from '../../components/ChoiceGroup.vue'
import CommaSentence from '../../components/CommaSentence.vue'
import FeedbackMessage from '../../components/FeedbackMessage.vue'
import ProgressMeter from '../../components/ProgressMeter.vue'
import { blocks } from './data.js'

const active = ref(0)
const freshState = () => ({ index: 0, answers: {}, checked: {}, finished: false })
const states = reactive(blocks.map(freshState))
const block = computed(() => blocks[active.value])
const state = computed(() => states[active.value])
const item = computed(() => block.value.items[state.value.index])
const answer = computed(() => state.value.answers[state.value.index])
const checked = computed(() => Boolean(state.value.checked[state.value.index]))
const options = computed(() => item.value.options?.map((label, value) => ({ label, value })) ?? [])
const selected = computed(() => Array.isArray(answer.value) ? answer.value : [])
const correct = (task, value, kind) => kind === 'choice'
  ? value === task.answer
  : Array.isArray(value) && value.length === task.answer.length && task.answer.every((part, index) =>
      kind === 'build' ? value[index] === part : value.includes(part))
const isCorrect = computed(() => correct(item.value, answer.value, block.value.kind))
const score = computed(() => block.value.items.reduce((sum, task, index) =>
  sum + (state.value.checked[index] && correct(task, state.value.answers[index], block.value.kind) ? 1 : 0), 0))

function choose(value) {
  if (!checked.value) state.value.answers[state.value.index] = value
}
function addWord(word) {
  if (checked.value || selected.value.includes(word) || selected.value.length >= 2) return
  choose([...selected.value, word])
}
function removeWord(index) {
  if (checked.value) return
  choose(selected.value.filter((_, position) => position !== index))
}
function toggleComma(position) {
  if (checked.value) return
  choose(selected.value.includes(position)
    ? selected.value.filter(value => value !== position)
    : [...selected.value, position].sort((a, b) => a - b))
}
function check() {
  if (block.value.kind === 'choice' && answer.value === undefined) return
  if (block.value.kind === 'build' && selected.value.length !== 2) return
  if (block.value.kind === 'commas' && answer.value === undefined) choose([])
  state.value.checked[state.value.index] = true
}
function next() {
  if (!checked.value) return
  if (state.value.index + 1 === block.value.items.length) state.value.finished = true
  else state.value.index++
}
function replay() {
  states[active.value] = freshState()
}
function goNextBlock() {
  if (active.value + 1 < blocks.length) active.value++
}
const givenAnswer = (task, value) => block.value.kind === 'choice'
  ? task.options[value] ?? 'нет ответа'
  : block.value.kind === 'build'
    ? value?.join(' ') || 'нет ответа'
    : value?.length ? value.join(', ') : 'запятые не выбраны'
const correctAnswer = task => block.value.kind === 'choice'
  ? task.options[task.answer]
  : block.value.kind === 'build' ? task.answer.join(' ') : task.correct
</script>

<template>
  <div class="game-layout participle-practice">
    <h1>Причастие: от действия к обороту</h1>
    <p>Четыре блока: образуй причастие, собери словосочетание, найди оборот и расставь запятые.</p>
    <nav class="block-nav" aria-label="Блоки тренажёра">
      <TouchButton v-for="(entry, index) in blocks" :key="entry.id" :variant="active === index ? 'primary' : 'secondary'" :aria-current="active === index ? 'step' : undefined" @click="active = index">
        {{ index + 1 }}. {{ entry.title }}
      </TouchButton>
    </nav>

    <SurfacePanel class="game-layout">
      <template v-if="state.finished">
        <h2>{{ block.title }}: результат</h2>
        <p>Верно: {{ score }} из {{ block.items.length }}.</p>
        <div class="action-row">
          <TouchButton @click="replay">Повторить блок</TouchButton>
          <TouchButton v-if="active + 1 < blocks.length" variant="secondary" @click="goNextBlock">Следующий блок</TouchButton>
        </div>
        <h3>Разбор заданий</h3>
        <article v-for="(task, index) in block.items" :key="index" class="review">
          <h4>{{ index + 1 }}. {{ task.prompt }}</h4>
          <p>{{ correct(task, state.answers[index], block.kind) ? '✓ Верно' : '✕ Неверно' }}. Ваш ответ: {{ givenAnswer(task, state.answers[index]) }}.</p>
          <p>Правильный ответ: {{ correctAnswer(task) }}. {{ task.explanation }}</p>
        </article>
      </template>

      <template v-else>
        <h2>{{ block.title }}</h2>
        <p>{{ block.instruction }}</p>
        <details class="rule"><summary>Памятка</summary><p>{{ block.rule }}</p></details>
        <ProgressMeter :current="Object.keys(state.checked).length" :total="block.items.length" label="Проверено" />
        <p>Задание {{ state.index + 1 }} из {{ block.items.length }} · Верно: {{ score }}</p>
        <h3>{{ item.prompt }}</h3>

        <ChoiceGroup v-if="block.kind === 'choice'" :options="options" :selected="answer" :disabled="checked" :label="item.prompt" @select="choose" />

        <template v-else-if="block.kind === 'build'">
          <div class="built-words" role="group" aria-label="Собранное словосочетание">
            <TouchButton v-for="(word, index) in selected" :key="word" variant="secondary" :disabled="checked" :aria-label="`Убрать слово ${word}`" @click="removeWord(index)">{{ word }} ×</TouchButton>
            <span v-if="!selected.length">Выбери два слова</span>
          </div>
          <div class="word-bank" role="group" aria-label="Слова для выбора">
            <TouchButton v-for="word in item.words" :key="word" variant="secondary" :disabled="checked || selected.includes(word) || selected.length >= 2" @click="addWord(word)">{{ word }}</TouchButton>
          </div>
          <div class="action-row"><TouchButton v-if="!checked" variant="secondary" :disabled="!selected.length" @click="choose([])">Очистить</TouchButton></div>
        </template>

        <template v-else>
          <p>Номера обозначают возможные места для запятых. Можно оставить все места пустыми.</p>
          <CommaSentence :chunks="item.chunks" selectable :selected="selected" :disabled="checked" @toggle="toggleComma" />
        </template>

        <FeedbackMessage v-if="checked" :kind="isCorrect ? 'success' : 'error'" :title="isCorrect ? 'Верно!' : 'Пока неверно'">
          <p>Правильный ответ: {{ correctAnswer(item) }}.</p>
          <p>{{ item.explanation }}</p>
        </FeedbackMessage>
        <div class="action-row">
          <TouchButton v-if="!checked" :disabled="block.kind === 'choice' ? answer === undefined : block.kind === 'build' && selected.length !== 2" @click="check">Проверить</TouchButton>
          <TouchButton v-else @click="next">{{ state.index + 1 === block.items.length ? 'Посмотреть результат' : 'Дальше' }}</TouchButton>
        </div>
      </template>
    </SurfacePanel>
  </div>
</template>

<style scoped>
.participle-practice { max-width: 1440px; }
.block-nav, .action-row, .word-bank, .built-words { display: flex; flex-wrap: wrap; gap: 12px; }
.rule, .review, .built-words { border: 1px solid var(--color-border, #cdd8df); border-radius: 12px; padding: 16px; }
.rule summary { cursor: pointer; font-weight: 700; }
.built-words { min-height: 80px; align-items: center; }
.review { margin-top: 12px; }
.review h4 { margin: 0; }
</style>
