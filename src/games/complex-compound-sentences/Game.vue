<script setup>
const source = `${import.meta.env.BASE_URL}complex-compound-sentences.html`
</script>

<template>
  <section aria-label="Сложные и осложнённые предложения">
    <p>9 разделов · 90 заданий · 9–11 классы</p>
    <iframe class="trainer-frame" :src="source" title="Тренажёр «Сложные и осложнённые предложения»" />
  </section>
</template>

<style scoped>
.trainer-frame { display: block; width: 100%; min-height: 1100px; border: 0; border-radius: 18px; background: #edf3f7; }
@media (max-width: 780px) { .trainer-frame { min-height: 1450px; } }
</style>
