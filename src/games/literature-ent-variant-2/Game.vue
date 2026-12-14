<script setup>
import EntMixedTrainer from '../../components/EntMixedTrainer.vue'
import { questions } from './data.js'
</script>

<template>
  <EntMixedTrainer
    title="Русская литература · вариант 2"
    intro="40 заданий по произведениям из программы ЕНТ для школ с нерусским языком обучения: 25 с одним ответом, 5 по контексту, 5 с несколькими ответами и 5 на соответствие. Максимум — 50 баллов."
    :questions="questions"
    specification="https://new.testcenter.kz/wp-content/uploads/2025/10/03_%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B0%D1%8F-%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0-%D1%81-%D0%BD%D0%B5%D1%80%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%BC-%D1%8F%D0%B7.-%D0%BE%D0%B1%D1%83%D1%87%D0%B5%D0%BD%D0%B8%D1%8F.pdf"
    specification-label="спецификации НЦТ для школ с нерусским языком обучения"
    weighted-score
  />
</template>
