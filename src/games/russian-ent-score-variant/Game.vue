<script setup>
import EntMixedTrainer from '../../components/EntMixedTrainer.vue'
import { questions } from './data.js'
</script>

<template>
  <EntMixedTrainer title="Русский язык · вариант по ошибкам · ЕНТ" intro="40 новых заданий: 25 с одним ответом, 5 по тексту, 5 с несколькими ответами и 5 на соответствие. После проверки каждого задания в режиме обучения открывается объяснение. Максимум — 50 тренировочных баллов." :questions="questions" specification="https://testcenter.kz/wp-content/uploads/2025/10/05_%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-%D1%8F%D0%B7%D1%8B%D0%BA.pdf" specification-label="спецификации НЦТ по русскому языку" weighted-score allow-back />
</template>
