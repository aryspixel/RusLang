<script setup>
import EntMixedTrainer from '../../components/EntMixedTrainer.vue'
import { questions } from './data.js'
</script>

<template>
  <EntMixedTrainer title="Русская литература · вариант по ошибкам · ЕНТ" intro="40 новых заданий: 25 с одним ответом, 5 по одному контексту, 5 с несколькими ответами и 5 на соответствие. Разбор объясняет произведение, приём и доказательство. Максимум — 50 тренировочных баллов." :questions="questions" specification="https://testcenter.kz/wp-content/uploads/2025/10/04_%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B0%D1%8F-%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0_%D1%80%D1%83%D1%81.pdf" specification-label="спецификации НЦТ по русской литературе" weighted-score allow-back />
</template>
