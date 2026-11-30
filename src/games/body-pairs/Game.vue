<script setup>
import { computed, ref } from 'vue'
import SurfacePanel from '../../components/SurfacePanel.vue'
import TouchButton from '../../components/TouchButton.vue'
import FeedbackMessage from '../../components/FeedbackMessage.vue'
import ProgressMeter from '../../components/ProgressMeter.vue'
import { pairs, sentences } from './data.js'

const shuffle = items => [...items].sort(() => Math.random() - .5)
const tab = ref('pairs')
const showKz = ref(true)
const left = ref(shuffle(pairs))
const right = ref(shuffle(pairs))
const matched = ref([])
const bodyId = ref(null)
const actionId = ref(null)
const pairPhase = ref('answer')
const pairCorrect = computed(() => bodyId.value === actionId.value)
const correctPair = computed(() => pairs.find(p => p.id === bodyId.value))
const sentenceIndex = ref(0)
const bank = ref(shuffle(sentences[0].words.map((word, id) => ({ word, id }))))
const placed = ref([])
const sentencePhase = ref('answer')
const sentenceCorrect = ref(false)
const sentenceScore = ref(0)
const task = computed(() => sentences[sentenceIndex.value])
const sentenceText = computed(() => task.value.words.join(' '))

function select(kind, id) {
  if (pairPhase.value !== 'answer' || matched.value.includes(id)) return
  const target = kind === 'body' ? bodyId : actionId
  target.value = target.value === id ? null : id
}
function checkPair() {
  if (!bodyId.value || !actionId.value || pairPhase.value !== 'answer') return
  pairPhase.value = 'feedback'
  if (pairCorrect.value) matched.value = [...matched.value, bodyId.value]
}
function nextPair() {
  bodyId.value = null
  actionId.value = null
  pairPhase.value = matched.value.length === pairs.length ? 'result' : 'answer'
}
function resetPairs() {
  left.value = shuffle(pairs)
  right.value = shuffle(pairs)
  matched.value = []
  bodyId.value = null
  actionId.value = null
  pairPhase.value = 'answer'
}
function addWord(id) {
  if (sentencePhase.value !== 'answer' || placed.value.includes(id)) return
  placed.value = [...placed.value, id]
}
function removeWord(id) {
  if (sentencePhase.value !== 'answer') return
  placed.value = placed.value.filter(value => value !== id)
}
function checkSentence() {
  if (sentencePhase.value !== 'answer') return
  sentenceCorrect.value = placed.value.length === task.value.words.length && placed.value.every((id, index) => id === index)
  if (sentenceCorrect.value) sentenceScore.value++
  sentencePhase.value = 'feedback'
}
function startSentence() {
  placed.value = []
  bank.value = shuffle(task.value.words.map((word, id) => ({ word, id })))
  sentencePhase.value = 'answer'
}
function nextSentence() {
  if (sentenceIndex.value === sentences.length - 1) sentencePhase.value = 'result'
  else { sentenceIndex.value++; startSentence() }
}
function resetSentences() {
  sentenceIndex.value = 0
  sentenceScore.value = 0
  startSentence()
}
</script>

<template>
  <div class="game-layout">
    <h1>🔎 Найди пару! «Моё тело»</h1>
    <p>Учимся говорить, что умеют глаза, уши, нос, рот, руки и ноги.</p>
    <div class="action-row" role="group" aria-label="Части игры">
      <TouchButton :variant="tab === 'pairs' ? 'primary' : 'secondary'" :aria-pressed="tab === 'pairs'" @click="tab = 'pairs'">1. Найди пару</TouchButton>
      <TouchButton :variant="tab === 'sentences' ? 'primary' : 'secondary'" :aria-pressed="tab === 'sentences'" @click="tab = 'sentences'">2. Собери предложение</TouchButton>
    </div>

    <SurfacePanel v-if="tab === 'pairs'">
      <h2>🧩 Часть тела + действие</h2>
      <p>Нажми слева на часть тела, а справа — на подходящее действие. За каждую правильную пару робот Бип получает звезду!</p>
      <ProgressMeter :current="matched.length" :total="pairs.length" label="Найдено пар" />
      <p>⭐ {{ matched.length }}</p>
      <template v-if="pairPhase !== 'result'">
        <div class="pair-grid">
          <div><h3>Часть тела — Дене мүшесі</h3><div class="pair-column">
            <button v-for="item in left" :key="item.id" type="button" class="pair-tile" :class="{ selected: bodyId === item.id, matched: matched.includes(item.id) }" :aria-pressed="bodyId === item.id" :disabled="matched.includes(item.id) || pairPhase !== 'answer'" @click="select('body', item.id)">
              <span class="emoji">{{ item.symbol }}</span><span>{{ item.body }}<small v-if="showKz">{{ item.bodyKz }}</small></span><span v-if="matched.includes(item.id)">✓</span>
            </button>
          </div></div>
          <div><h3>Что делает? — Не істейді?</h3><div class="pair-column">
            <button v-for="item in right" :key="item.id" type="button" class="pair-tile" :class="{ selected: actionId === item.id, matched: matched.includes(item.id) }" :aria-pressed="actionId === item.id" :disabled="matched.includes(item.id) || pairPhase !== 'answer'" @click="select('action', item.id)">
              <span class="emoji">{{ item.actionSymbol }}</span><span>{{ item.action }}<small v-if="showKz">{{ item.actionKz }}</small></span><span v-if="matched.includes(item.id)">✓</span>
            </button>
          </div></div>
        </div>
        <label class="translation-toggle"><input v-model="showKz" type="checkbox"> Показывать перевод на казахский</label>
        <FeedbackMessage v-if="pairPhase === 'feedback'" :kind="pairCorrect ? 'success' : 'error'" :title="pairCorrect ? 'Верно! ⭐' : 'Попробуй ещё'">
          <p>Правильная пара: {{ correctPair.body }} — {{ correctPair.action }}. {{ correctPair.bodyKz }} — {{ correctPair.actionKz }}.</p>
        </FeedbackMessage>
        <div class="action-row"><TouchButton v-if="pairPhase === 'answer'" :disabled="!bodyId || !actionId" @click="checkPair">✓ Проверить</TouchButton><TouchButton v-else @click="nextPair">Дальше →</TouchButton><TouchButton variant="secondary" @click="resetPairs">↻ Новая игра</TouchButton></div>
      </template>
      <template v-else><FeedbackMessage kind="success" title="🎉 Все пары найдены!" /><div class="action-row"><TouchButton @click="tab = 'sentences'">Перейти к предложениям →</TouchButton><TouchButton variant="secondary" @click="resetPairs">↻ Новая игра</TouchButton></div></template>
    </SurfacePanel>

    <SurfacePanel v-else>
      <h2>✏️ Собери предложение</h2>
      <p>Нажимай на слова по порядку. Когда предложение готово, проверь его. Если ошибся, нажми на слово в ответе, чтобы убрать.</p>
      <template v-if="sentencePhase !== 'result'">
        <ProgressMeter :current="sentenceIndex + 1" :total="sentences.length" label="Задание" />
        <p>✅ {{ sentenceScore }} верных</p>
        <div class="sentence-prompt"><p>Посмотри на картинку и составь предложение.</p><strong>{{ task.pic }} {{ task.hint }}</strong><p>Қазақша: {{ task.kz }}</p></div>
        <div class="word-row answer-row" aria-label="Составленное предложение">
          <span v-if="!placed.length">Выбери слова снизу…</span>
          <button v-for="id in placed" :key="id" type="button" class="word-card" :disabled="sentencePhase !== 'answer'" @click="removeWord(id)">{{ task.words[id] }}</button>
        </div>
        <div class="word-row" aria-label="Слова для выбора"><button v-for="item in bank" :key="item.id" type="button" class="word-card" :disabled="placed.includes(item.id) || sentencePhase !== 'answer'" @click="addWord(item.id)">{{ item.word }}</button></div>
        <FeedbackMessage v-if="sentencePhase === 'feedback'" :kind="sentenceCorrect ? 'success' : 'error'" :title="sentenceCorrect ? 'Правильно!' : 'Не совсем так'">
          <p>Правильный ответ: {{ sentenceText }} Прочитай предложение вслух.</p>
        </FeedbackMessage>
        <div class="action-row"><TouchButton v-if="sentencePhase === 'answer'" :disabled="!placed.length" @click="checkSentence">✓ Проверить</TouchButton><TouchButton v-else @click="nextSentence">{{ sentenceIndex === sentences.length - 1 ? 'Показать итог' : 'Дальше →' }}</TouchButton><TouchButton v-if="sentencePhase === 'answer'" variant="secondary" @click="placed = []">Очистить</TouchButton><TouchButton variant="secondary" @click="resetSentences">↻ Сначала</TouchButton></div>
        <details><summary>💬 Подсказка</summary><p>Кто? + Что делает? / Кім? + Не істейді?<br>Например: «Я слушаю ушами». — «Мен құлағыммен естимін».</p></details>
      </template>
      <template v-else><FeedbackMessage kind="success" title="🏆 Все предложения собраны!"><p>Верных ответов: {{ sentenceScore }} из {{ sentences.length }}.</p></FeedbackMessage><TouchButton @click="resetSentences">↻ Сначала</TouchButton></template>
    </SurfacePanel>
  </div>
</template>

<style scoped>
.pair-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 16px 0; }
.pair-column { display: grid; gap: 10px; }
.pair-tile { min-height: 76px; width: 100%; display: flex; align-items: center; gap: 12px; padding: 10px 14px; border: 2px solid var(--color-border); border-radius: var(--radius-control); background: white; color: inherit; font: inherit; font-weight: 700; text-align: left; cursor: pointer; }
.pair-tile.selected { outline: 3px solid var(--color-focus); }
.pair-tile.matched { background: var(--color-selected); }
.pair-tile small { display: block; font-size: .8em; font-weight: 400; }
.emoji { font-size: 2rem; }
.translation-toggle { display: flex; align-items: center; gap: 10px; min-height: 48px; }
.translation-toggle input { width: 22px; height: 22px; }
.sentence-prompt { background: var(--color-selected); border-radius: var(--radius-control); padding: 14px; margin: 16px 0; }
.sentence-prompt strong { font-size: 1.5rem; }
.word-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; min-height: 72px; margin: 14px 0; }
.answer-row { border: 2px dashed var(--color-border); border-radius: var(--radius-control); padding: 10px; }
.word-card { min-height: 56px; padding: 10px 16px; border: 2px solid var(--color-border); border-radius: var(--radius-control); background: white; color: inherit; font: inherit; font-weight: 700; cursor: pointer; }
.word-card:disabled { opacity: .55; }
details summary { min-height: 48px; padding: 10px 0; cursor: pointer; }
@media (max-width: 600px) { .pair-grid { gap: 8px; } .pair-tile { gap: 5px; padding: 8px; font-size: .9em; } .emoji { font-size: 1.5rem; } }
</style>
