<script setup>
import { computed, reactive, ref } from 'vue'
import SurfacePanel from '../../components/SurfacePanel.vue'
import TouchButton from '../../components/TouchButton.vue'
import ChoiceGroup from '../../components/ChoiceGroup.vue'
import FeedbackMessage from '../../components/FeedbackMessage.vue'
import ProgressMeter from '../../components/ProgressMeter.vue'
import levels from './data.json'

const active = ref(0)
const states = reactive(levels.map(() => ({ index: 0, answers: {}, checked: {}, finished: false })))
const level = computed(() => levels[active.value])
const state = computed(() => states[active.value])
const task = computed(() => level.value.items[state.value.index])
const answer = computed(() => state.value.answers[state.value.index])
const checked = computed(() => !!state.value.checked[state.value.index])
const score = computed(() => level.value.items.reduce((sum, item, index) => sum + (state.value.checked[index] && state.value.answers[index] === item.answer ? 1 : 0), 0))
const options = computed(() => task.value.options.map((label, value) => ({ label, value })))

function choose(value) {
  if (!checked.value) state.value.answers[state.value.index] = value
}
function check() {
  if (answer.value !== undefined) state.value.checked[state.value.index] = true
}
function next() {
  if (!checked.value) return
  if (state.value.index + 1 === level.value.items.length) state.value.finished = true
  else state.value.index++
}
function replay() {
  states[active.value] = { index: 0, answers: {}, checked: {}, finished: false }
}
</script>

<template>
  <div class="game-layout participle-game">
    <h1>Причастие и деепричастие</h1>
    <p>Интерактивный тренажёр · от простого к сложному. Выберите один ответ, проверьте его и переходите дальше.</p>
    <nav class="level-nav" aria-label="Уровни тренажёра">
      <TouchButton v-for="(entry, index) in levels" :key="entry.title" :variant="active === index ? 'primary' : 'secondary'" :aria-current="active === index ? 'step' : undefined" @click="active = index">{{ entry.title }}</TouchButton>
    </nav>
    <details class="rule-note">
      <summary>Правила-подсказки</summary>
      <p><strong>Причастие:</strong> какой? Признак предмета по действию. Оборот после определяемого слова обычно выделяется запятыми, перед ним — обычно нет. При личном местоимении обособляется.</p>
      <p><strong>Деепричастие:</strong> что делая? что сделав? Добавочное действие. Оборот обычно обособляется независимо от позиции. Проверь, что основное и добавочное действия выполняет один субъект.</p>
    </details>
    <SurfacePanel class="game-layout">
      <template v-if="state.finished">
        <h2>{{ level.title }}: результат</h2>
        <p>Баллы: {{ score }} из {{ level.items.length }}.</p>
        <p>{{ score === level.items.length ? 'Отлично! Переходите к следующему уровню.' : 'Повторите правила и попробуйте ещё раз.' }}</p>
        <div class="action-row">
          <TouchButton @click="replay">Повторить уровень</TouchButton>
          <TouchButton v-if="active + 1 < levels.length" variant="secondary" @click="active++">Следующий уровень</TouchButton>
        </div>
      </template>
      <template v-else>
        <ProgressMeter :current="Object.keys(state.checked).length" :total="level.items.length" label="Проверено" />
        <p>Уровень {{ active + 1 }} из {{ levels.length }} · Задание {{ state.index + 1 }} из {{ level.items.length }} · Баллы: {{ score }}</p>
        <h2>{{ task.prompt }}</h2>
        <ChoiceGroup :options="options" :selected="answer" :disabled="checked" :label="task.prompt" @select="choose" />
        <FeedbackMessage v-if="checked" :kind="answer === task.answer ? 'success' : 'error'" :title="answer === task.answer ? 'Верно!' : 'Ошибка.'">
          <p>Правильный ответ: {{ task.options[task.answer] }}. {{ task.explanation }}</p>
        </FeedbackMessage>
        <div class="action-row">
          <TouchButton v-if="!checked" :disabled="answer === undefined" @click="check">Проверить</TouchButton>
          <TouchButton v-else @click="next">{{ state.index + 1 === level.items.length ? 'Показать результат' : 'Дальше' }}</TouchButton>
        </div>
      </template>
    </SurfacePanel>
  </div>
</template>

<style scoped>
.participle-game { max-width: 1440px; }
.level-nav { display: flex; flex-wrap: wrap; gap: 12px; }
.rule-note { padding: 16px; border: 1px solid var(--color-border, #cdd8df); border-radius: 12px; }
.rule-note summary { cursor: pointer; font-weight: 700; }
</style>
