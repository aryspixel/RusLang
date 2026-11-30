<script setup>
import { computed, reactive, ref } from 'vue'
import SurfacePanel from '../../components/SurfacePanel.vue'
import TouchButton from '../../components/TouchButton.vue'
import ChoiceGroup from '../../components/ChoiceGroup.vue'
import FeedbackMessage from '../../components/FeedbackMessage.vue'
import ProgressMeter from '../../components/ProgressMeter.vue'
import { levels, rules } from './data.js'

const active = ref(0)
const sessions = reactive(levels.map(() => ({ index: 0, score: 0, selected: null, finished: false })))
const level = computed(() => levels[active.value])
const session = computed(() => sessions[active.value])
const question = computed(() => level.value.questions[session.value.index])
const options = computed(() => question.value[2].map((label, value) => ({ label, value })))
const answered = computed(() => session.value.selected !== null)
const correct = computed(() => session.value.selected === question.value[3])

function choose(value) {
  if (answered.value || session.value.finished) return
  session.value.selected = value
  if (correct.value) session.value.score++
}
function next() {
  if (!answered.value) return
  if (session.value.index === level.value.questions.length - 1) session.value.finished = true
  else {
    session.value.index++
    session.value.selected = null
  }
}
function repeat() {
  sessions[active.value] = { index: 0, score: 0, selected: null, finished: false }
}
function reset() {
  levels.forEach((_, index) => {
    sessions[index] = { index: 0, score: 0, selected: null, finished: false }
  })
  active.value = 0
}
</script>

<template>
  <div class="game-layout">
    <h1>Сложные предложения</h1>
    <p>От грамматической основы до разных видов связи в одном предложении. Выбери один ответ, прочитай объяснение и переходи дальше.</p>

    <details class="game-help">
      <summary>📖 Схемы и правила — открыть памятку</summary>
      <div class="rule-grid">
        <article v-for="rule in rules" :key="rule.title" class="rule-card">
          <h2>{{ rule.title }}</h2>
          <p>{{ rule.text }}</p>
          <p v-if="rule.scheme"><strong>{{ rule.scheme }}</strong></p>
          <p v-if="rule.example">{{ rule.example }}</p>
        </article>
      </div>
    </details>

    <nav class="game-tabs" aria-label="Уровни тренажёра">
      <TouchButton v-for="(item, index) in levels" :key="item.name"
        :variant="active === index ? 'primary' : 'secondary'"
        :aria-pressed="active === index" @click="active = index">
        {{ item.name }}<span v-if="sessions[index].finished"> · завершён</span>
      </TouchButton>
    </nav>

    <SurfacePanel v-if="session.finished" class="game-layout">
      <h2>Уровень завершён</h2>
      <p>{{ level.name }}</p>
      <p class="result">Верных ответов с первой попытки: <strong>{{ session.score }} из {{ level.questions.length }}</strong></p>
      <p>Можно повторить уровень или выбрать следующий.</p>
      <div class="action-row">
        <TouchButton @click="repeat">Повторить уровень</TouchButton>
        <TouchButton v-if="active < levels.length - 1" variant="secondary" @click="active++">Следующий уровень</TouchButton>
      </div>
    </SurfacePanel>

    <SurfacePanel v-else class="game-layout">
      <p>{{ level.name }}</p>
      <ProgressMeter :current="session.index + 1" :total="level.questions.length" label="Задание" />
      <h2>{{ question[0] }}</h2>
      <p class="sentence">{{ question[1] }}</p>
      <ChoiceGroup :options="options" :selected="session.selected" :disabled="answered"
        :label="question[0]" @select="choose" />
      <FeedbackMessage v-if="answered" :kind="correct ? 'success' : 'error'"
        :title="correct ? 'Верно!' : 'Пока не совсем верно.'">
        <p>Правильный ответ: {{ question[2][question[3]] }}</p>
        <p>{{ question[4] }}</p>
      </FeedbackMessage>
      <div v-if="answered" class="action-row">
        <TouchButton @click="next">Дальше</TouchButton>
      </div>
    </SurfacePanel>

    <div class="action-row"><TouchButton variant="secondary" @click="reset">Начать заново</TouchButton></div>
  </div>
</template>

<style scoped>
.sentence { font-size: clamp(24px, 2vw, 36px); font-weight: 650; overflow-wrap: anywhere; }
.result { font-size: 1.3rem; }
.rule-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 16px; margin-top: 20px; }
.rule-card { padding: 16px; border-radius: 12px; background: var(--surface, #f3f4ff); }
.rule-card h2 { font-size: 1.15rem; margin-top: 0; }
</style>
