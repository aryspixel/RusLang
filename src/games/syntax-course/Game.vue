<template>
  <section aria-label="Синтаксис: от простого к сложному">
    <p class="syntax-intro">14 тематических модулей · 280 заданий · 9–11 классы</p>
    <iframe
      class="syntax-frame"
      :src="source"
      title="Практикум «Синтаксис: от простого к сложному»"
    />
  </section>
</template>

<script setup>
const source = `${import.meta.env.BASE_URL}syntax.html`
</script>

<style scoped>
.syntax-intro { margin: 0 0 1rem; }
.syntax-frame { display: block; width: 100%; min-height: 1100px; border: 0; border-radius: 18px; background: #f0f4fa; }
@media (max-width: 780px) { .syntax-frame { min-height: 1450px; } }
</style>
