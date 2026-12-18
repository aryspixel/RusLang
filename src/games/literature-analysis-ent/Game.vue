<script setup>
import EntMixedTrainer from '../../components/EntMixedTrainer.vue'
import { questions } from './data.js'
</script>

<template>
  <EntMixedTrainer
    title="Литература · анализ текста · ЕНТ"
    intro="20 заданий по темам, где были потеряны баллы: деталь, пейзаж, композиция, тезис и вывод, герои и противопоставление. Учебные пересказы обозначены как пересказы."
    :questions="questions"
    specification="https://testcenter.kz/wp-content/uploads/2025/10/04_%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B0%D1%8F-%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0_%D1%80%D1%83%D1%81.pdf"
    specification-label="спецификации НЦТ по русской литературе"
    allow-back
  />
</template>
