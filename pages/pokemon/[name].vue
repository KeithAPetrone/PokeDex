<script setup lang="ts">
import { usePokemonStore } from '~/stores/pokemon'
import type { PokemonDetail } from '~/server/types'

const route = useRoute()
const name = route.params.name as string
const pokemonStore = usePokemonStore()
const isShiny = ref(false)

const { data: pokemon, pending, error } = await useFetch<PokemonDetail>(`/api/pokemon/${name}`)

const currentSprite = computed(() => {
  if (!pokemon.value) return ''
  return isShiny.value ? pokemon.value.sprites.front_shiny : pokemon.value.sprites.front_default
})

const goBack = () => {
  navigateTo('/')
}

const toggleFavorite = () => {
  if (pokemon.value) {
    pokemonStore.toggleFavorite(pokemon.value.name.toLowerCase())
  }
}
</script>

<template>
  <div class="profile-page">
    <div v-if="pending" class="loading">
      <div class="spinner"></div>
      <p>Fetching details for {{ name }}...</p>
    </div>

    <div v-else-if="error" class="error">
      <p>We couldn't find information for "{{ name }}".</p>
      <button @click="goBack" class="back-button">Go Back to List</button>
    </div>

    <div v-else-if="pokemon" class="pokemon-detail">
      <div class="navigation-row">
        <button @click="goBack" class="back-button">
          <span class="icon">&larr;</span> Back to List
        </button>
        
        <button 
          @click="toggleFavorite" 
          :class="['fav-button', { 'is-fav': pokemonStore.isFavorite(pokemon.name.toLowerCase()) }]"
        >
          <span class="star">{{ pokemonStore.isFavorite(pokemon.name.toLowerCase()) ? '★' : '☆' }}</span>
          {{ pokemonStore.isFavorite(pokemon.name.toLowerCase()) ? 'Remove from Favorites' : 'Add to Favorites' }}
        </button>
      </div>

      <div class="detail-card">
        <div class="header-section" :style="{ backgroundColor: pokemon.types[0].color }">
          <div class="id-tag">#{{ String(pokemon.id).padStart(3, '0') }}</div>
          <h2>{{ pokemon.name }}</h2>
          <div class="type-container">
            <span 
              v-for="type in pokemon.types" 
              :key="type.name" 
              class="type-tag"
            >
              {{ type.name.toUpperCase() }}
            </span>
          </div>
        </div>

        <div class="flavor-text-box">
          <p>{{ pokemon.flavorText }}</p>
        </div>

        <div class="content-section">
          <div class="image-column">
            <div class="large-image-wrapper">
              <img 
                :src="currentSprite" 
                :alt="pokemon.name" 
                :class="{ 'is-shiny-img': isShiny }"
                loading="lazy" 
              />
            </div>
            <button @click="isShiny = !isShiny" :class="['shiny-toggle', { active: isShiny }]">
              <span class="sparkle">✨</span> {{ isShiny ? 'Show Normal' : 'Show Shiny' }}
            </button>
          </div>

          <div class="info-column">
            <div class="stats-container">
              <h3>Base Stats</h3>
              <div v-for="stat in pokemon.stats" :key="stat.name" class="stat-row">
                <div class="stat-label">{{ stat.name }}</div>
                <div class="stat-bar-bg">
                  <div 
                    class="stat-bar-fill" 
                    :style="{ 
                      width: stat.percent + '%',
                      backgroundColor: pokemon.types[0].color 
                    }"
                  ></div>
                </div>
                <div class="stat-value">{{ stat.value }}</div>
              </div>
            </div>

            <div class="physical-info">
              <div class="info-group">
                <label>Height</label>
                <p>{{ pokemon.height / 10 }} m</p>
              </div>
              <div class="info-group">
                <label>Weight</label>
                <p>{{ pokemon.weight / 10 }} kg</p>
              </div>
            </div>
            <div class="info-group">
              <label>Abilities</label>
              <p>{{ pokemon.abilities }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  padding-bottom: 3rem;
}

.navigation-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.back-button, .fav-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.2rem;
  border-radius: var(--border-radius);
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
}

.back-button {
  background-color: var(--white);
  color: var(--black);
  border: 2px solid #ddd;
}

.back-button:hover {
  background-color: #eee;
  border-color: #ccc;
  transform: translateX(-5px);
}

.fav-button {
  background-color: var(--white);
  color: var(--black);
  border: 2px solid var(--secondary);
}

.fav-button.is-fav {
  background-color: var(--secondary);
  color: var(--black);
}

.fav-button:hover {
  transform: scale(1.05);
}

.star {
  font-size: 1.2rem;
}

.detail-card {
  background-color: var(--white);
  border-radius: var(--border-radius);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  max-width: 800px;
  margin: 0 auto;
}

.header-section {
  color: var(--white);
  padding: 2.5rem 1rem;
  text-align: center;
  position: relative;
  transition: background-color 0.5s ease;
}

.flavor-text-box {
  padding: 1.5rem 2.5rem 0;
  text-align: center;
  font-style: italic;
  color: #555;
  line-height: 1.6;
  font-size: 1.1rem;
}

.id-tag {
  position: absolute;
  top: 1rem;
  left: 1rem;
  background-color: rgba(255, 255, 255, 0.2);
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-weight: bold;
  font-size: 0.9rem;
}

.header-section h2 {
  margin: 0 0 1rem 0;
  font-size: 2.5rem;
  letter-spacing: 1px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.type-container {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
}

.type-tag {
  padding: 0.4rem 1rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  background-color: rgba(255, 255, 255, 0.15);
}

.content-section {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  padding: 2rem 2.5rem 2.5rem;
  gap: 3rem;
  align-items: start;
}

@media (max-width: 600px) {
  .content-section {
    grid-template-columns: 1fr;
    text-align: center;
    gap: 2rem;
  }
}

.image-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.large-image-wrapper {
  background-color: var(--light-gray);
  border-radius: 50%;
  aspect-ratio: 1/1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  border: 10px solid var(--white);
  box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.05);
  width: 100%;
}

.large-image-wrapper img {
  width: 100%;
  max-width: 250px;
  image-rendering: auto;
  transition: transform 0.3s ease;
}

.is-shiny-img {
  filter: drop-shadow(0 0 10px rgba(255, 215, 0, 0.5));
  transform: scale(1.05);
}

.shiny-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  border: 2px solid #ddd;
  background: white;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
}

.shiny-toggle:hover {
  background: #f0f0f0;
  border-color: #ccc;
}

.shiny-toggle.active {
  background: #fff9e6;
  border-color: #ffd700;
  color: #b8860b;
}

.info-column {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.stats-container h3 {
  margin: 0 0 1rem 0;
  font-size: 1.2rem;
  color: #333;
}

.stat-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.stat-label {
  width: 100px;
  font-size: 0.8rem;
  text-transform: uppercase;
  color: #777;
  font-weight: bold;
}

.stat-bar-bg {
  flex-grow: 1;
  height: 10px;
  background-color: #eee;
  border-radius: 5px;
  overflow: hidden;
}

.stat-bar-fill {
  height: 100%;
  border-radius: 5px;
  transition: width 1s ease-out;
}

.stat-value {
  width: 30px;
  font-size: 0.9rem;
  font-weight: bold;
  color: #333;
  text-align: right;
}

.physical-info {
  display: flex;
  gap: 2rem;
}

.info-group label {
  display: block;
  font-size: 0.85rem;
  text-transform: uppercase;
  color: #999;
  letter-spacing: 1px;
  font-weight: bold;
  margin-bottom: 0.25rem;
}

.info-group p {
  margin: 0;
  font-size: 1.3rem;
  color: var(--black);
  font-weight: 600;
}

.loading, .error {
  text-align: center;
  padding: 5rem 0;
}

.spinner {
  width: 60px;
  height: 60px;
  border: 6px solid #eee;
  border-top: 6px solid var(--primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1.5rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>

