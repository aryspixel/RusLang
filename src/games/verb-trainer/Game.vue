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
const answered = computed(() => session.value.answers[questionIndex.value] !== undefined)
const choice = computed(() => session.value.answers[questionIndex.value] ?? null)
const checked = computed(() => answered.value)
const correct = computed(() => session.value.order.filter(i => session.value.answers[i] === topic.value.questions[i].a).length)
const answerCount = computed(() => session.value.order.filter(i => session.value.answers[i] !== undefined).length)
const errors = computed(() => session.value.order.filter(i => session.value.answers[i] !== topic.value.questions[i].a))
const allAnswered = computed(() => answerCount.value === session.value.order.length)
const resultPercent = computed(() => Math.round(correct.value / session.value.order.length * 100))
const wrongCount = computed(() => session.value.order.length - correct.value)
watch(state, value => { try { localStorage.setItem(storageKey, JSON.stringify(value)) } catch { /* Continue without persistence. */ } }, { deep: true })
function switchTo(id, mode = state.value.mode) {
  state.value.topic = id; state.value.mode = mode; ensureSession(); hint.value = false; review.value = false
}
function go(index) {
  if (index < 0 || index >= session.value.order.length) return
  session.value.index = index; hint.value = false
}
function choose(index) {
  if (checked.value && state.value.mode !== 'exam') return
  session.value.answers[questionIndex.value] = index
}
function finish() {
  if (answerCount.value < session.value.order.length) { go(session.value.order.findIndex(i => session.value.answers[i] === undefined)); return }
  session.value.finished = true
  if (!session.value.onlyErrors) state.value.best[topic.value.id] = Math.max(state.value.best[topic.value.id] || 0, correct.value)
}
function next() {
  if (!answered.value) return
  if (allAnswered.value) { if (state.value.mode !== 'exam') finish(); return }
  let index = session.value.order.findIndex((i, n) => n > session.value.index && session.value.answers[i] === undefined)
  if (index < 0) index = session.value.order.findIndex(i => session.value.answers[i] === undefined)
  go(index)
}
function finishExam() { if (state.value.mode === 'exam' && allAnswered.value) finish() }
function restart(onlyErrors = false) {
  const order = onlyErrors ? [...errors.value] : topic.value.questions.map((_, i) => i)
  if (!order.length) return
  state.value.sessions[key.value] = { index: 0, answers: {}, order, finished: false, onlyErrors }
  hint.value = false; review.value = false
}
</script>

<template>
  <div class="trainer">
    <header class="hero"><div><p class="eyebrow">РУССКИЙ ЯЗЫК · ГРАММАТИКА</p><h1>Глагол</h1><p>20 разделов · 400 заданий · три режима работы</p></div><div class="hero-note">9–11 классы<br><small>рекомендация предварительная</small></div></header>
    <div class="workspace">
    <SurfacePanel class="panel navigation">
      <div class="navigation-head"><h2>Темы</h2><span>{{ Object.keys(state.best).length }} / {{ topics.length }} пройдено</span></div>
      <div v-for="group in [...new Set(topics.map(t => t.group))]" :key="group" class="topic-group"><h3>{{ group }}</h3><div class="topics"><button v-for="(item, itemIndex) in topics.filter(t => t.group === group)" :key="item.id" type="button" class="topic-button" :class="{ active: state.topic === item.id }" :aria-pressed="state.topic === item.id" @click="switchTo(item.id)"><span>{{ item.name }}</span><span v-if="state.best[item.id] !== undefined" class="topic-score">{{ state.best[item.id] }}/20</span></button></div></div>
    </SurfacePanel>
    <SurfacePanel class="panel exercise">
      <div class="section-head"><div><p class="eyebrow">{{ topic.group }}</p><h2>{{ topic.name }}</h2><p>{{ session.onlyErrors ? `Повтор ошибок · ${session.order.length} заданий` : '20 заданий в разделе' }}</p></div><span class="section-count">{{ topics.findIndex(t => t.id === state.topic) + 1 }} / {{ topics.length }}</span></div>
      <div class="mode-tabs" aria-label="Режим"><button v-for="mode in modes" :key="mode.id" type="button" :class="{ active: state.mode === mode.id }" :aria-pressed="state.mode === mode.id" @click="switchTo(state.topic, mode.id)">{{ mode.label }}</button></div>
      <p class="mode-description" role="status">{{ state.mode === 'learn' ? 'Обучение: правило и подсказка доступны до ответа.' : state.mode === 'practice' ? 'Тренировка: отвечайте без предварительной подсказки; после выбора увидите разбор.' : 'Экзамен: отвечайте без правила и текущего счёта; итог откроется после всех заданий.' }}</p>
      <details v-if="state.mode === 'learn'" open :key="state.topic"><summary>Правило и инструкция</summary><p>{{ topic.rule }}</p></details>
      <template v-if="session.finished">
        <div class="result" role="status">
          <h2>Результат: {{ topic.name }}</h2>
          <p>{{ session.onlyErrors ? 'Работа над ошибками' : modes.find(mode => mode.id === state.mode)?.label }} · {{ session.order.length }} заданий</p>
          <div class="result-grid">
            <div class="result-metric"><strong>{{ correct }} / {{ session.order.length }}</strong><span>Правильно</span></div>
            <div class="result-metric result-wrong"><strong>{{ wrongCount }}</strong><span>Ошибок</span></div>
            <div class="result-metric"><strong>{{ resultPercent }}%</strong><span>Успеваемость</span></div>
            <div class="result-metric"><strong>{{ session.order.length - answerCount }}</strong><span>Не выполнено</span></div>
          </div>
          <p>{{ wrongCount ? 'Повторите задания, в которых ошиблись.' : 'Отлично! Все задания раздела выполнены правильно.' }}</p>
        </div>
        <div class="actions"><TouchButton variant="secondary" @click="restart()">Повторить весь раздел</TouchButton><TouchButton variant="secondary" :disabled="!wrongCount" @click="review = !review">{{ review ? 'Скрыть ошибки' : 'Разобрать ошибки' }}</TouchButton><TouchButton variant="secondary" :disabled="!wrongCount" @click="restart(true)">Работа над ошибками</TouchButton><TouchButton v-if="topics.findIndex(t => t.id === state.topic) < topics.length - 1" @click="switchTo(topics[topics.findIndex(t => t.id === state.topic) + 1].id)">Следующий раздел →</TouchButton></div>
        <div v-if="review"><article v-for="i in errors" :key="i" class="error"><h3>{{ topic.questions[i].p }}</h3><p>Ваш ответ: {{ topic.questions[i].options[session.answers[i]] }}</p><p>Правильно: {{ topic.questions[i].options[topic.questions[i].a] }}</p><p>{{ topic.questions[i].why }}</p></article></div>
      </template>
      <template v-else>
        <div class="progress-head"><strong>Задание {{ session.index + 1 }} из {{ session.order.length }}</strong><span>{{ state.mode === 'exam' ? `Отвечено ${answerCount}` : `Верно ${correct} из ${answerCount}` }}</span></div><div class="progress-track"><span :style="{ width: `${100 * answerCount / session.order.length}%` }"></span></div>
        <h2 class="question">{{ question.p }}</h2>
        <div class="options"><button v-for="(option, index) in question.options" :key="index" type="button" class="option" :class="{ chosen: state.mode === 'exam' && choice === index, right: state.mode !== 'exam' && checked && index === question.a, wrong: state.mode !== 'exam' && checked && choice === index && index !== question.a }" :disabled="checked && state.mode !== 'exam'" :aria-pressed="choice === index" @click="choose(index)"><span class="option-letter">{{ 'АБВГД'[index] }}</span><span>{{ option }}<small v-if="state.mode !== 'exam' && checked && index === question.a">Верный ответ</small><small v-else-if="state.mode !== 'exam' && checked && choice === index">Ваш ответ</small></span></button></div>
        <div v-if="checked && state.mode !== 'exam'" class="feedback" :class="choice === question.a ? 'success' : 'error-feedback'" role="status"><strong>{{ choice === question.a ? 'Верно!' : `Есть ошибка. Правильный ответ: ${question.options[question.a]}` }}</strong><p>{{ question.why }}</p><div v-if="choice !== question.a" class="correction"><strong>Подсказка по правилу</strong><p>{{ topic.rule }}</p></div></div>
        <div v-else-if="hint && state.mode === 'learn'" class="feedback" role="status"><strong>Подсказка</strong><p>{{ topic.rule }}</p></div>
        <div class="actions"><TouchButton variant="secondary" :disabled="session.index === 0" @click="go(session.index - 1)">Назад</TouchButton><TouchButton v-if="state.mode === 'learn' && !checked" variant="secondary" @click="hint = !hint">Подсказка</TouchButton><TouchButton variant="secondary" @click="restart()">Начать заново</TouchButton><TouchButton v-if="state.mode === 'exam' && allAnswered" @click="finishExam">Завершить тест</TouchButton><TouchButton v-else :disabled="!checked" @click="next">{{ allAnswered ? 'Результат' : 'Далее' }}</TouchButton></div>
        <p v-if="state.mode === 'exam' && allAnswered" class="ready-note" role="status">Все ответы даны. Нажмите «Завершить тест», чтобы увидеть результат.</p>
        <div class="dots"><button v-for="(i, index) in session.order" :key="index" type="button" :class="{ current: index === session.index, answered: state.mode === 'exam' && session.answers[i] !== undefined, right: state.mode !== 'exam' && session.answers[i] !== undefined && session.answers[i] === topic.questions[i].a, wrong: state.mode !== 'exam' && session.answers[i] !== undefined && session.answers[i] !== topic.questions[i].a }" :aria-label="`Задание ${index + 1}${state.mode === 'exam' && session.answers[i] !== undefined ? ', отвечено' : ''}`" @click="go(index)">{{ index + 1 }}</button></div>
      </template>
    </SurfacePanel>
    </div>
  </div>
</template>

<style scoped>
.trainer{max-width:1440px;margin:auto;color:#19324f}.hero{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:32px;margin-bottom:20px;border-radius:24px;background:linear-gradient(120deg,#173b71,#315d9c);color:white;box-shadow:0 12px 28px #183d7030}.hero h1{margin:4px 0;font-size:clamp(36px,4vw,56px)}.hero p{margin:4px 0}.eyebrow{margin:0;color:#577399;font-size:.8em;font-weight:800;letter-spacing:.09em;text-transform:uppercase}.hero .eyebrow{color:#d4e5ff}.hero-note{padding:14px 20px;border:1px solid #ffffff70;border-radius:16px;text-align:center;font-weight:700;white-space:nowrap}.hero-note small{font-weight:400}.workspace{display:grid;grid-template-columns:minmax(275px,320px) minmax(0,1fr);align-items:start;gap:20px}.panel{display:grid;gap:18px;min-width:0}.navigation{max-height:calc(100vh - 50px);overflow:auto}.navigation-head,.section-head,.progress-head{display:flex;justify-content:space-between;align-items:center;gap:12px}.navigation-head h2,.section-head h2{margin:0}.navigation-head span,.section-count{color:#55708e;font-weight:700}.topic-group h3{margin:0 0 8px;color:#647b96;font-size:.9em;text-transform:uppercase}.topics{display:grid;gap:8px}.topic-button{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:52px;width:100%;padding:10px 14px;border:1px solid #ccd9e9;border-radius:12px;background:#f6f9fd;color:#243c59;text-align:left;font:inherit;cursor:pointer}.topic-button.active{border-color:#1759a3;background:#e5f0fd;color:#123f73;font-weight:700}.topic-score{white-space:nowrap;font-size:.8em}.section-head{padding-bottom:14px;border-bottom:1px solid #d8e2ee}.section-head p{margin:5px 0 0;color:#60758e}.section-count{padding:8px 12px;border-radius:99px;background:#eef4fc;white-space:nowrap}.mode-tabs{display:flex;flex-wrap:wrap;gap:8px;padding:6px;border-radius:14px;background:#edf3fb}.mode-tabs button{flex:1;min-width:130px;min-height:48px;padding:9px 15px;border:0;border-radius:10px;background:transparent;color:#284569;font:inherit;font-weight:700;cursor:pointer}.mode-tabs button.active{background:white;color:#154c8a;box-shadow:0 2px 8px #1d42651f}.progress-head{font-size:.93em}.progress-head span{color:#647b96}.progress-track{height:10px;overflow:hidden;border-radius:99px;background:#e5edf7}.progress-track span{display:block;height:100%;border-radius:99px;background:#386eaf;transition:width .2s}.question{margin:0;font-size:clamp(24px,2.3vw,32px);line-height:1.3}.options{display:grid;gap:12px}.option{display:flex;align-items:center;gap:16px;min-height:70px;width:100%;padding:13px 18px;text-align:left;font:inherit;border:2px solid #ccd9e9;border-radius:15px;background:white;color:#19324f;cursor:pointer;transition:background .15s,border-color .15s,box-shadow .15s}.option:hover:not(:disabled){border-color:#6e9bd0}.option.chosen{border-color:#1759a3;background:#dbeafe;box-shadow:0 0 0 3px #1759a32a}.option.right{border-color:#237754;background:#e5f5eb}.option.wrong{border-color:#a23243;background:#fff0f1}.option-letter{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:11px;background:#edf3fa;color:#315e92;font-weight:800}.option.chosen .option-letter{background:#1759a3;color:white}.option.right .option-letter{background:#237754;color:white}.option.wrong .option-letter{background:#a23243;color:white}.option small{display:block;margin-top:4px;font-size:.75em;font-weight:700}.option-mark{margin-left:auto;color:#1759a3;font-weight:900}.option:disabled{cursor:default;opacity:1}.feedback,.error{padding:18px;border:1px solid #cbd9e9;border-radius:15px;background:#f7fafd}.feedback p,.error p{margin:8px 0 0}.feedback.success{border-color:#9dcfb3;background:#eef8f2}.feedback.error-feedback{border-color:#e7b8be;background:#fff4f4}.correction{margin-top:16px;padding-top:14px;border-top:1px solid #e7b8be}.actions,.dots{display:flex;flex-wrap:wrap;gap:10px}.ready-note{margin:0;color:#315e92;font-weight:700}.dots{padding-top:14px;border-top:1px solid #d8e2ee}.dots button{min-width:48px;min-height:48px;border:1px solid #cbd9e9;border-radius:9px;background:#f7fafd;color:#2d4e72;font:inherit;cursor:pointer}.dots button.current{border:2px solid #1759a3;background:#e5f0fd;font-weight:bold}details{padding:14px;border:1px solid #d6e1ee;border-radius:12px;background:#f8fafd}summary{min-height:48px;cursor:pointer;font-weight:bold}.trainer button:focus-visible,.trainer summary:focus-visible{outline:3px solid #e48c1e;outline-offset:2px}@media(max-width:900px){.workspace{grid-template-columns:1fr}.exercise{order:1}.navigation{order:2;max-height:none}.hero{padding:22px}}@media(max-width:580px){.hero{display:block}.hero-note{display:inline-block;margin-top:12px}.section-head{align-items:flex-start}.mode-tabs button{min-width:0}.option{padding:12px}}
.mode-description{margin:0;padding:12px 16px;border-left:4px solid #487cb8;border-radius:10px;background:#f0f6fd;color:#2f527b}.dots button.answered{border-color:#7399c7;background:#e5f0fd;color:#174d86}.dots button.right{border-color:#237754;background:#e5f5eb;color:#17613f}.dots button.wrong{border-color:#a23243;background:#fff0f1;color:#92283b}.dots button.current{box-shadow:0 0 0 3px #1759a333}
.result h2{margin:0}.result p{margin:10px 0}.result-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:18px 0}.result-metric{display:flex;flex-direction:column;justify-content:center;min-height:110px;padding:18px;border-radius:14px;background:#f0f6f8}.result-metric strong{font-size:clamp(28px,3vw,38px);line-height:1.1;color:#176d74}.result-metric span{margin-top:8px;color:#31546a;font-weight:700}.result-wrong strong{color:#b84245}@media(max-width:580px){.result-grid{gap:8px}.result-metric{min-height:96px;padding:12px}.result-metric strong{font-size:26px}}
</style>
