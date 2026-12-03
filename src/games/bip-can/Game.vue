<script setup>
import { computed, ref } from 'vue'
import { quiz, sentences, actions, bodyPairs, dictionary } from './data.js'

const tab = ref('one')
const answers = ref(Array(quiz.length).fill(null))
const quizChecked = ref(false)
const quizDone = ref(false)
const quizScore = computed(() => quiz.filter((item, i) => answers.value[i] === item[2]).length)
function resetQuiz() { answers.value = Array(quiz.length).fill(null); quizChecked.value = false; quizDone.value = false }

function shuffle(items) { return [...items].sort(() => Math.random() - 0.5) }
const sentenceIndex = ref(0)
const pool = ref(shuffle(sentences[0][1].map((word, id) => ({ word, id }))))
const picked = ref([])
const sentenceChecked = ref(false)
const sentenceDone = ref(false)
const sentenceCorrect = computed(() => picked.value.length === sentences[sentenceIndex.value][1].length && picked.value.every((id, i) => id === i))
function setSentence(index) {
  sentenceIndex.value = index
  pool.value = shuffle(sentences[index][1].map((word, id) => ({ word, id })))
  picked.value = []
  sentenceChecked.value = false
  sentenceDone.value = false
}
function nextSentence() { setSentence((sentenceIndex.value + 1) % sentences.length) }

const mimeIndex = ref(0)
const hiddenLabel = ref(false)
const bodyOrder = ref(shuffle(bodyPairs.map((_, i) => i)))
const verbOrder = ref(shuffle(bodyPairs.map((_, i) => i)))
const selectedBody = ref(null)
const matched = ref([])
const matchFeedback = ref('')
const matchResult = ref('Выбери две карточки, чтобы составить предложение')
function resetMatch() {
  bodyOrder.value = shuffle(bodyPairs.map((_, i) => i))
  verbOrder.value = shuffle(bodyPairs.map((_, i) => i))
  selectedBody.value = null
  matched.value = []
  matchFeedback.value = ''
  matchResult.value = 'Выбери две карточки, чтобы составить предложение'
}
function chooseVerb(i) {
  if (selectedBody.value === null) { matchFeedback.value = 'Сначала выбери часть тела'; return }
  if (i !== selectedBody.value) {
    matchFeedback.value = `Не подходит. Верная пара: ${bodyPairs[selectedBody.value].body} — ${bodyPairs[selectedBody.value].verb}.`
    return
  }
  const pair = bodyPairs[i]
  matched.value = [...matched.value, i]
  selectedBody.value = null
  matchResult.value = `Мы ${pair.verb} ${pair.body.toLocaleLowerCase('ru-RU')} — ${pair.kz}`
  matchFeedback.value = matched.value.length === bodyPairs.length ? 'Отлично! Все пары найдены! ⭐' : 'Правильно! Прочитай предложение вслух'
}
</script>

<template>
  <div class="bip game-layout">
    <header class="bip-panel"><h1>🤖 Бип учится играть!</h1><p>Учимся говорить: «Я умею», «Я не умею», «А ты умеешь?» • RU / KZ</p></header>
    <nav class="bip-tabs" aria-label="Блоки игры">
      <button v-for="[id, title] in [['one','1. Умеет ли Бип?'],['two','2. Собери предложение'],['three','3. Покажи и угадай'],['five','4. Части тела и действия'],['four','Словарик RU/KZ']]" :key="id" :class="{ active: tab === id }" :aria-current="tab === id ? 'page' : undefined" @click="tab = id">{{ title }}</button>
    </nav>
    <section v-show="tab === 'one'" class="bip-panel"><h2>✅ Умеет ли Бип?</h2><p>Прочитай вопрос и выбери ответ. Верные ответы узнаешь из диалога о Бипе.</p>
      <template v-if="quizDone"><p class="bip-result">Верно: {{ quizScore }} из {{ quiz.length }}.</p><button class="bip-button primary" @click="resetQuiz">Заново</button></template>
      <template v-else><div class="bip-grid"><div v-for="([emoji, question, correct], i) in quiz" :key="i" class="bip-card"><div class="bip-emoji" aria-hidden="true">{{ emoji }}</div><h3>{{ question }}</h3><button v-for="choice in [true, false]" :key="String(choice)" class="bip-choice" :class="{ selected: answers[i] === choice, correct: quizChecked && correct === choice, wrong: quizChecked && answers[i] === choice && correct !== choice }" :aria-pressed="answers[i] === choice" :disabled="quizChecked" @click="answers[i] = choice">{{ choice ? 'Да, умеет' : 'Нет, не умеет' }}<span v-if="quizChecked && correct === choice"> ✓</span><span v-else-if="quizChecked && answers[i] === choice"> ✗</span></button><p v-if="quizChecked" class="bip-correction">Верный ответ: {{ correct ? 'Да, умеет' : 'Нет, не умеет' }}.</p></div></div>
        <p v-if="quizChecked" role="status" class="bip-feedback">Верно: {{ quizScore }} из {{ quiz.length }}. Прочитай правильные ответы.</p><div class="bip-actions"><button v-if="!quizChecked" class="bip-button primary" :disabled="answers.some(answer => answer === null)" @click="quizChecked = true">Проверить</button><button v-else class="bip-button primary" @click="quizDone = true">Дальше</button><button v-if="!quizChecked" class="bip-button" @click="resetQuiz">Заново</button></div></template>
    </section>
    <section v-show="tab === 'two'" class="bip-panel"><h2>🧩 Собери предложение</h2><p>Нажимай на слова по порядку. В конце точку искать не нужно — собери предложение правильно.</p><p class="bip-progress">Предложение {{ sentenceIndex + 1 }} из {{ sentences.length }}</p><div class="bip-emoji" aria-hidden="true">{{ sentences[sentenceIndex][0] }}</div>
      <template v-if="sentenceDone"><p class="bip-result">Предложение завершено.</p><button class="bip-button primary" @click="nextSentence">{{ sentenceIndex === sentences.length - 1 ? 'Заново' : 'Следующее ➜' }}</button></template>
      <template v-else><div class="bip-words"><button v-for="item in pool" :key="item.id" class="bip-word" :disabled="sentenceChecked || picked.includes(item.id)" @click="picked.push(item.id)">{{ item.word }}</button></div><p class="bip-sentence">{{ picked.map(id => sentences[sentenceIndex][1][id]).join(' ') || 'Здесь появится предложение' }}</p><p v-if="sentenceChecked" role="status" class="bip-feedback">{{ sentenceCorrect ? 'Верно! Молодец! ⭐' : 'Пока не получилось.' }} Правильно: {{ sentences[sentenceIndex][1].join(' ') }}.</p><div class="bip-actions"><button v-if="!sentenceChecked" class="bip-button primary" :disabled="!picked.length" @click="sentenceChecked = true">Проверить</button><button v-else class="bip-button primary" @click="sentenceDone = true">Дальше</button><button v-if="!sentenceChecked" class="bip-button" @click="picked = []">Очистить</button></div></template>
    </section>
    <section v-show="tab === 'three'" class="bip-panel"><h2>🎭 Покажи и угадай</h2><p>Один ребёнок показывает действие без слов. Другой угадывает. Можно скрыть подпись, чтобы было интереснее.</p><div class="bip-card bip-mime"><div class="bip-emoji" aria-hidden="true">{{ actions[mimeIndex][0] }}</div><template v-if="!hiddenLabel"><h3>{{ actions[mimeIndex][1] }}</h3><p>{{ actions[mimeIndex][2] }}</p></template><div class="bip-actions"><button class="bip-button primary" @click="mimeIndex = (mimeIndex + 1) % actions.length">Другая карточка ➜</button><button class="bip-button" @click="hiddenLabel = !hiddenLabel">{{ hiddenLabel ? 'Показать подпись' : 'Скрыть подпись' }}</button></div></div></section>
    <section v-show="tab === 'five'" class="bip-panel"><h2>👀 Чем мы это делаем?</h2><p>Найди пару: нажми на часть тела, потом на подходящее действие. Прочитай получившееся предложение.</p><div class="bip-match"><div><h3>Чем? — Немен?</h3><button v-for="i in bodyOrder" :key="i" class="bip-match-button" :class="{ selected: selectedBody === i, correct: matched.includes(i) }" :disabled="matched.includes(i)" @click="selectedBody = i; matchFeedback = 'Теперь выбери действие'">{{ bodyPairs[i].emoji }} {{ bodyPairs[i].body }}</button></div><div><h3>Что делаем? — Не істейміз?</h3><button v-for="i in verbOrder" :key="i" class="bip-match-button" :class="{ correct: matched.includes(i) }" :disabled="matched.includes(i)" @click="chooseVerb(i)">{{ bodyPairs[i].verb }}</button></div></div><p class="bip-feedback" role="status">{{ matchFeedback }}</p><p class="bip-progress">Найдено {{ matched.length }} из {{ bodyPairs.length }} пар</p><p class="bip-sentence">{{ matchResult }}</p><button class="bip-button" @click="resetMatch">Перемешать ↻</button><p>Например: <b>Мы ходим ногами</b> — Біз аяқпен жүреміз</p></section>
    <section v-show="tab === 'four'" class="bip-panel"><h2>📚 Слова-помощники</h2><dl class="bip-dict"><div v-for="[ru, kz] in dictionary" :key="ru"><dt>{{ ru }}</dt><dd>{{ kz }}</dd></div></dl><p class="bip-sentence"><b>Я умею прыгать</b> — Мен секіре аламын<br><b>Я не умею петь</b> — Мен ән айта алмаймын<br><b>А ты умеешь?</b> — Ал сен істей аласың ба?</p></section>
    <footer>Блоки независимы. Можно начинать с любого задания. Работает без интернета.</footer>
  </div>
</template>

<style scoped>
.bip{max-width:1180px;margin:auto;padding:18px;color:#24385c;background:linear-gradient(140deg,#e8f6ff,#fff5e8,#ffeefa);border-radius:24px}.bip-panel{background:#fff;border-radius:24px;padding:22px;margin-bottom:16px;box-shadow:0 8px 26px #376ca01c}.bip h1{font-size:clamp(30px,4vw,46px);color:#1766ae}.bip h2{font-size:32px}.bip p{font-size:20px;line-height:1.5}.bip-tabs,.bip-actions,.bip-words{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0}.bip button{cursor:pointer;font:700 19px Arial,sans-serif}.bip button:disabled{opacity:.65;cursor:default}.bip button:focus-visible{outline:4px solid #e7a333;outline-offset:3px}.bip-tabs button,.bip-button{min-height:56px;padding:12px 18px;border:2px solid #b9d9f4;border-radius:16px;background:#fff;color:#285787}.bip-tabs .active,.bip-button.primary{color:#fff;background:#267dd2;border-color:#267dd2}.bip-grid,.bip-match{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.bip-card{border:2px solid #d8e8f6;border-radius:22px;padding:18px;text-align:center;background:#faffff}.bip-card h3{font-size:23px}.bip-emoji{font-size:80px;text-align:center}.bip-choice,.bip-match-button{display:block;width:100%;min-height:64px;padding:12px;margin:10px 0;border:2px solid #ccdeed;border-radius:14px;background:white;color:#24385c}.bip-choice.selected,.bip-match-button.selected{border-color:#418ee4;background:#dceeff}.bip-choice.correct,.bip-match-button.correct{background:#d8f8e6;border-color:#27945c}.bip-choice.wrong{background:#ffe6e7;border-color:#d75e60}.bip-correction,.bip-progress{font-weight:bold}.bip-feedback{min-height:32px;font-weight:bold}.bip-sentence{min-height:64px;border:2px dashed #86b7e0;border-radius:16px;background:#eaf7ff;padding:16px;font-weight:bold}.bip-word{min-height:64px;padding:12px 18px;border:2px solid #eccb73;border-radius:14px;background:#fff0be;color:#24385c}.bip-result{font-weight:bold}.bip-mime{max-width:650px;margin:auto}.bip-mime .bip-actions{justify-content:center}.bip-match-button{min-height:76px;font-size:24px!important}.bip-dict{display:grid;grid-template-columns:repeat(2,1fr);gap:0 15px}.bip-dict div{display:contents}.bip-dict dt,.bip-dict dd{padding:12px;border-bottom:1px dashed #bdd3e7;font-size:20px;margin:0}.bip footer{text-align:center;padding:12px}@media(max-width:700px){.bip{padding:8px}.bip-panel{padding:16px}.bip-grid{grid-template-columns:1fr}.bip-match{gap:8px}.bip-match-button{font-size:18px!important;padding:8px}.bip-dict{grid-template-columns:1fr 1fr}}
</style>
