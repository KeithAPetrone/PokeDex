<script setup lang="ts">
import { usePokemonStore } from '~/stores/pokemon'

const pokemonStore = usePokemonStore()

onMounted(() => {
  pokemonStore.initializeStore()
})
</script>

<template>
  <div id="app">
    <header>
      <div class="container">
        <NuxtLink to="/" class="header-link">
          <h1>PokéDex</h1>
        </NuxtLink>
      </div>
    </header>
    <main class="container">
      <NuxtPage />
    </main>
    <footer>
      <div class="container">
        <p>Data provided by PokéAPI.</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.header-link {
  text-decoration: none;
  color: inherit;
}

main {
  min-height: calc(100vh - 250px);
}

footer {
  text-align: center;
  padding: 2rem 0;
  background-color: var(--white);
  border-top: 1px solid #eee;
  margin-top: 2rem;
  color: #666;
}
</style>
