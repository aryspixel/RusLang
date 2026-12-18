<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { quests } from './data.js'

const active = ref(null)
const index = ref(0)
const selected = ref(null)
const checked = ref(false)
const results = ref(Object.fromEntries(quests.map(q => [q.id, Array(q.story ? q.steps.length : q.items.length).fill(null)])))
const total = quests.reduce((sum, q) => sum + (q.story ? q.steps.length : q.items.length), 0)
const completed = computed(() => Object.values(results.value).flat().filter(x => x !== null).length)
const score = computed(() => Object.values(results.value).flat().reduce((sum, x) => sum + (x || 0), 0))
const block = computed(() => active.value === null ? null : quests[active.value])
const count = computed(() => block.value ? (block.value.story ? block.value.steps.length : block.value.items.length) : 0)
const item = computed(() => block.value ? (block.value.story ? block.value.steps[index.value] : block.value.items[index.value]) : null)
const choices = computed(() => block.value?.story ? block.value.steps.map((step, i) => ({ label: step.sentence, id: i })).filter(choice => results.value.story[choice.id] === null || choice.id === index.value) : item.value?.a.map((label, i) => ({ label, id: i })) || [])
const correct = computed(() => block.value?.story ? index.value : item.value?.ok)
const answerText = computed(() => block.value?.story ? item.value?.sentence : item.value?.reply)
const voices = ref([])
const chosenVoice = ref('')
const rate = ref('0.96')

function refreshVoices() {
  if (!('speechSynthesis' in window)) return
  voices.value = speechSynthesis.getVoices().filter(voice => /^ru([_-]|$)/i.test(voice.lang))
}
refreshVoices()
if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', refreshVoices)
onBeforeUnmount(() => {
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel()
    speechSynthesis.removeEventListener('voiceschanged', refreshVoices)
  }
})
function speak(text) {
  if (!text || !('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ru-RU'
  utterance.rate = Number(rate.value)
  utterance.voice = voices.value[Number(chosenVoice.value)] || voices.value[0] || null
  speechSynthesis.speak(utterance)
}
function openBlock(i) {
  window.speechSynthesis?.cancel()
  active.value = i
  const first = results.value[quests[i].id].findIndex(x => x === null)
  index.value = first < 0 ? 0 : first
  selected.value = null
  checked.value = false
}
function check() {
  if (selected.value === null || checked.value) return
  checked.value = true
  const right = selected.value === correct.value
  results.value[block.value.id][index.value] = right ? 2 : 0
}
function next() {
  if (!checked.value) return
  if (index.value + 1 < count.value) index.value++
  else index.value = count.value
  selected.value = null
  checked.value = false
}
function replay() {
  results.value[block.value.id] = Array(count.value).fill(null)
  index.value = 0
  selected.value = null
  checked.value = false
}
function resetAll() {
  results.value = Object.fromEntries(quests.map(q => [q.id, Array(q.story ? q.steps.length : q.items.length).fill(null)]))
  active.value = null
  index.value = 0
  window.speechSynthesis?.cancel()
}
</script>

<template>
  <section class="farm-game">
    <header class="farm-heading">
      <h1>🚜 Дедушкины поручения</h1>
      <p>Большая игра «На ферме» с Али и Саей: корми животных, узнавай голоса и следы, помогай дедушке и составляй предложения.</p>
    </header>
    <div class="farm-tools">
      <button type="button" @click="active = null">🏡 На ферму</button>
      <label>Голос <select v-model="chosenVoice"><option value="">Автоматически</option><option v-for="(voice, i) in voices" :key="i" :value="String(i)">{{ voice.name }}</option></select></label>
      <label>Темп <select v-model="rate"><option value="0.85">Медленно</option><option value="0.96">Естественно</option><option value="1.08">Быстрее</option></select></label>
      <button type="button" @click="speak('Али и Сая приехали на ферму.')">▶ Проверить голос</button>
      <button type="button" @click="resetAll">↺ Начать заново</button>
    </div>
    <p>⭐ {{ score }} звёзд · выполнено {{ completed }} из {{ total }}</p>
    <progress :value="completed" :max="total" aria-label="Общий прогресс" />
    <nav class="farm-modules" aria-label="Выбор игры">
      <button v-for="(quest, i) in quests" :key="quest.id" type="button" :aria-current="active === i ? 'true' : undefined" @click="openBlock(i)">
        <span aria-hidden="true">{{ quest.icon }}</span> {{ quest.name }}<small>{{ results[quest.id].filter(x => x !== null).length }} / {{ quest.story ? quest.steps.length : quest.items.length }}</small>
      </button>
    </nav>
    <div v-if="!block" class="farm-panel">
      <h2>👋 Привет, Али и Сая!</h2>
      <p>Дедушка ждёт помощников. Выбери любую игру, ответь на вопросы и собери звёзды. В каждой игре сначала слушай или смотри, потом выбирай ответ и произноси целое предложение.</p>
      <button type="button" @click="openBlock(0)">▶ Начать игру</button>
    </div>
    <div v-else class="farm-panel">
      <h2>{{ block.icon }} {{ block.name }}</h2>
      <p>{{ block.intro }}</p>
      <template v-if="index < count">
        <p>Задание {{ index + 1 }} из {{ count }}</p>
        <h3>{{ block.story ? `Что было ${index === 0 ? 'сначала' : index === count - 1 ? 'в конце' : 'потом'}?` : item.q }}</h3>
        <div v-if="item.face || item.emoji" class="farm-visual" aria-hidden="true">{{ item.face || item.emoji }}</div>
        <p v-if="item.voice">Голос: {{ item.voice }}</p>
        <p v-if="item.track">След: {{ { hoof: 'подкова', cloven: 'раздвоенное копыто', bird: 'три длинных пальца', paw: 'лапа', web: 'перепончатая лапка' }[item.track] }}</p>
        <button v-if="item.voice" type="button" @click="speak(item.voice)">🔊 Слушать</button>
        <div class="farm-answers">
          <button v-for="choice in choices" :key="choice.id" type="button" :disabled="checked" :aria-pressed="selected === choice.id" @click="selected = choice.id">{{ choice.label }}</button>
        </div>
        <button v-if="!checked" type="button" :disabled="selected === null" @click="check">Проверить</button>
        <div v-if="checked" class="farm-feedback" role="status">
          <p>{{ selected === correct ? 'Верно!' : 'Пока не так.' }} Правильный ответ: {{ block.story ? item.sentence : item.a[item.ok] }}. {{ answerText }}</p>
          <button type="button" @click="speak(answerText)">🔊 Повтори</button>
          <button type="button" @click="next">{{ index === count - 1 ? 'Завершить блок' : 'Дальше' }}</button>
        </div>
      </template>
      <div v-else class="farm-feedback" role="status">
        <h3>Блок завершён!</h3>
        <p>Звёзд: {{ results[block.id].reduce((a, b) => a + b, 0) }}</p>
        <button type="button" @click="replay">Сыграть ещё раз</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.farm-game{max-width:1200px;margin:auto;padding:16px;color:#233453}.farm-heading,.farm-panel{background:#fff;border:2px solid #dbe8e6;border-radius:24px;padding:24px;margin:16px 0}.farm-heading{background:linear-gradient(110deg,#e5f7eb,#fbf9e4 55%,#ffebdd)}.farm-heading h1{margin:0;font-size:clamp(30px,4vw,48px)}.farm-tools,.farm-modules,.farm-answers{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0}.farm-modules{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}.farm-answers{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}button,select{font:inherit}button{min-height:56px;padding:12px 18px;border:2px solid #b6d6ca;border-radius:14px;background:#fff;color:#233453;cursor:pointer}button:focus-visible,select:focus-visible{outline:4px solid #f3ac33}button[aria-pressed=true],button[aria-current=true]{background:#d9f7e3;border-color:#17946a}button:disabled{cursor:default}.farm-modules button{text-align:left}.farm-modules small{display:block}.farm-visual{font-size:80px;text-align:center;background:#f2fdfa;border-radius:20px;padding:12px}.farm-feedback{background:#e6f9ed;border-radius:16px;padding:16px;margin:16px 0}.farm-feedback button{margin:4px}.farm-game progress{width:100%;height:18px}.farm-tools label{display:flex;align-items:center;gap:8px}@media(max-width:550px){.farm-game{padding:8px}.farm-heading,.farm-panel{padding:16px}.farm-visual{font-size:56px}}
</style>
