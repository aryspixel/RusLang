<script setup>
import { computed, reactive, ref } from 'vue'
import SurfacePanel from '../../components/SurfacePanel.vue'
import TouchButton from '../../components/TouchButton.vue'
import ChoiceGroup from '../../components/ChoiceGroup.vue'
import FeedbackMessage from '../../components/FeedbackMessage.vue'
import ProgressMeter from '../../components/ProgressMeter.vue'
import { blocks } from './data.js'
import scene from './scene.png'
import pictures from './pictures.png'
import puppy from './puppy.png'

const active = ref(0)
const states = reactive(blocks.map(() => ({ index: 0, answers: {}, checked: {}, finished: false, words: [], buildChecked: false, writingDone: false })))
const block = computed(() => blocks[active.value])
const state = computed(() => states[active.value])
const task = computed(() => block.value.items?.[state.value.index])
const answer = computed(() => state.value.answers[state.value.index])
const checked = computed(() => !!state.value.checked[state.value.index])
const score = computed(() => block.value.items?.reduce((sum, item, i) => sum + (state.value.checked[i] && state.value.answers[i] === item.answer ? 1 : 0), 0) ?? 0)
const options = computed(() => task.value?.options.map((label, value) => ({ label, value })) ?? [])
const built = computed(() => state.value.words.join(' '))

function next() {
  if (state.value.index + 1 === block.value.items.length) state.value.finished = true
  else state.value.index++
}
function replay() {
  states[active.value] = { index: 0, answers: {}, checked: {}, finished: false, words: [], buildChecked: false, writingDone: false }
}
function addWord(word) {
  if (!state.value.buildChecked && state.value.words.length < 2 && !state.value.words.includes(word)) state.value.words.push(word)
}
</script>

<template>
  <div class="game-layout participle-dana">
    <h1>Что такое причастие?</h1>
    <p>Рассматриваем картинки, называем действия и помогаем Арману понять правило.</p>
    <img class="scene" :src="scene" alt="Дана показывает Арману фотографию летящей птицы" />
    <nav class="block-nav" aria-label="Части тренажёра">
      <TouchButton v-for="(entry, i) in blocks" :key="entry.title" :variant="active === i ? 'primary' : 'secondary'" :aria-current="active === i ? 'step' : undefined" @click="active = i">{{ entry.title }}</TouchButton>
    </nav>
    <SurfacePanel class="game-layout">
      <h2>{{ block.title }}</h2>
      <p v-for="line in block.lines" :key="line" class="dialog">{{ line }}</p>
      <p v-if="block.example" class="example"><strong>Образец:</strong> {{ block.example }}</p>
      <details v-if="block.note" class="note" open><summary>Памятка · Есте сақта</summary><p>{{ block.note }}</p><p v-if="block.kz" lang="kk">{{ block.kz }}</p></details>
      <p v-if="block.instruction">{{ block.instruction }}</p>

      <template v-if="block.items">
        <template v-if="state.finished">
          <h3>Результат: {{ score }} из {{ block.items.length }}</h3>
          <div class="action-row"><TouchButton @click="replay">Начать заново</TouchButton></div>
          <h3>Разбор заданий</h3>
          <article v-for="(item, i) in block.items" :key="i" class="review">
            <h4>{{ i + 1 }}. {{ item.prompt }}</h4>
            <p>{{ state.answers[i] === item.answer ? '✓ Верно' : '✕ Неверно' }}. Ваш ответ: {{ item.options[state.answers[i]] }}.</p>
            <p>Правильный ответ: {{ item.options[item.answer] }}. {{ item.explanation }}</p>
          </article>
        </template>
        <template v-else>
          <ProgressMeter :current="Object.keys(state.checked).length" :total="block.items.length" label="Проверено" />
          <p>Задание {{ state.index + 1 }} из {{ block.items.length }}</p>
          <div v-if="task.image !== undefined" class="visual" :style="{ backgroundImage: `url(${pictures})`, backgroundPosition: ['left', 'center', 'right'][task.image] }" role="img" :aria-label="task.prompt" />
          <h3>{{ task.prompt }}</h3>
          <ChoiceGroup :options="options" :selected="answer" :disabled="checked" :label="task.prompt" @select="value => state.answers[state.index] = value" />
          <FeedbackMessage v-if="checked" :kind="answer === task.answer ? 'success' : 'error'" :title="answer === task.answer ? 'Верно!' : 'Пока неверно'">
            <p>Правильный ответ: {{ task.options[task.answer] }}. {{ task.explanation }}</p>
            <p v-if="answer !== task.answer">Подсказка: {{ task.hint }}</p>
          </FeedbackMessage>
          <div class="action-row"><TouchButton v-if="!checked" :disabled="answer === undefined" @click="state.checked[state.index] = true">Проверить</TouchButton><TouchButton v-else @click="next">{{ state.index + 1 === block.items.length ? 'Посмотреть результат' : 'Дальше' }}</TouchButton></div>
        </template>
      </template>

      <template v-else-if="block.kind === 'build'">
        <p class="selected-words" aria-live="polite">{{ built || 'Выбери два слова' }}</p>
        <div class="action-row"><TouchButton v-for="word in ['щенок', 'бегущий', 'читающий', 'птица']" :key="word" variant="secondary" :disabled="state.buildChecked || state.words.includes(word) || state.words.length === 2" @click="addWord(word)">{{ word }}</TouchButton></div>
        <FeedbackMessage v-if="state.buildChecked" :kind="built === 'бегущий щенок' ? 'success' : 'error'" :title="built === 'бегущий щенок' ? 'Верно!' : 'Пока неверно'"><p>Правильный ответ: бегущий щенок. Щенок бежит → бегущий щенок.</p></FeedbackMessage>
        <div class="action-row"><TouchButton v-if="!state.buildChecked" :disabled="state.words.length !== 2" @click="state.buildChecked = true">Проверить</TouchButton><TouchButton v-else @click="state.finished = true">Дальше</TouchButton><TouchButton variant="secondary" @click="replay">{{ state.buildChecked ? 'Начать заново' : 'Очистить' }}</TouchButton></div>
        <p v-if="state.finished">Словосочетание собрано. Можно перейти к следующей части.</p>
      </template>

      <template v-else-if="block.kind === 'writing'">
        <img class="puppy" :src="puppy" alt="Бегущий щенок" />
        <label>Кто на картинке?<input type="text" placeholder="Например: щенок" /></label>
        <label>Что он делает?<input type="text" placeholder="..." /></label>
        <label>Какой он по действию?<input type="text" placeholder="..." /></label>
        <details><summary>Подсказка</summary><p>Щенок бежит → бегущий щенок.</p></details>
        <p>Это задание проверяется вместе с учителем: ответы здесь не оцениваются автоматически.</p>
      </template>
      <div v-else class="action-row"><TouchButton @click="active = 1">К заданиям</TouchButton></div>
    </SurfacePanel>
  </div>
</template>

<style scoped>
.participle-dana { max-width: 1440px; }
.scene { width: 100%; max-height: 330px; object-fit: cover; border-radius: 16px; }
.block-nav, .action-row { display: flex; flex-wrap: wrap; gap: 12px; }
.dialog, .example, .note, .review { padding: 16px; border-radius: 12px; border: 1px solid var(--color-border, #cdd8df); }
.dialog { border-left-width: 4px; }
.visual { width: 100%; height: 200px; background-size: 300% 100%; background-repeat: no-repeat; border-radius: 12px; }
.selected-words { min-height: 64px; padding: 16px; border: 1px solid var(--color-border, #cdd8df); border-radius: 12px; }
.puppy { display: block; width: min(100%, 350px); border-radius: 12px; }
label { display: block; margin: 16px 0; }
input { display: block; width: 100%; min-height: 56px; padding: 12px; font: inherit; }
</style>
