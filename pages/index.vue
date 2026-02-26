<script setup lang="ts">
import { usePokemonStore } from '~/stores/pokemon'
import type { PokemonListItem } from '~/server/types'

const pokemonStore = usePokemonStore()
const searchQuery = ref('')
const debouncedSearchQuery = ref('')
const selectedType = ref('all')
const showFavoritesOnly = ref(false)

let debounceTimeout: any
watch(searchQuery, (newVal) => {
  if (debounceTimeout) clearTimeout(debounceTimeout)
  debounceTimeout = setTimeout(() => {
    debouncedSearchQuery.value = newVal
  }, 300)
})

const { data: types } = await useFetch<string[]>('/api/types')

const fetchParams = computed(() => {
  const params: Record<string, string | number> = {}
  if (showFavoritesOnly.value) {
    if (pokemonStore.favorites.length > 0) {
      params.names = pokemonStore.favorites.join(',')
    } else {
      params.names = 'none' 
    }
  } else {
    params.limit = 60
    params.type = selectedType.value
    if (debouncedSearchQuery.value) {
      params.search = debouncedSearchQuery.value
    }
  }
  return params
})

const { data, pending, error } = await useFetch<{ results: PokemonListItem[] }>('/api/pokemon', {
  query: fetchParams,
  watch: [selectedType, showFavoritesOnly, debouncedSearchQuery]
})

const filteredPokemon = computed<PokemonListItem[]>(() => {
  const results = data.value?.results || []
  if (!searchQuery.value) return results
  
  const query = searchQuery.value.toLowerCase().trim()
  return results.filter((pokemon) => 
    pokemon.name.toLowerCase().includes(query)
  )
})

const toggleFavorite = (name: string, event: Event) => {
  event.stopPropagation()
  pokemonStore.toggleFavorite(name)
}
</script>

<template>
  <div class="landing-page">
    <div class="filter-controls">
      <div class="search-container">
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Search by Pokémon name..." 
          class="search-input"
        />
      </div>

      <div class="type-filter">
        <select v-model="selectedType" class="type-select" :disabled="showFavoritesOnly">
          <option value="all">All Types</option>
          <option v-for="type in types" :key="type" :value="type">
            {{ type.charAt(0).toUpperCase() + type.slice(1) }}
          </option>
        </select>
      </div>

      <div class="favorites-toggle">
        <button 
          :class="['fav-toggle-btn', { active: showFavoritesOnly }]"
          @click="showFavoritesOnly = !showFavoritesOnly"
        >
          <span class="star">{{ showFavoritesOnly ? '★' : '☆' }}</span>
          Favorites Only
        </button>
      </div>
    </div>

    <div v-if="pending" class="loading">
      <div class="spinner"></div>
      <p>Loading your PokéDex...</p>
    </div>

    <div v-else-if="error" class="error">
      <p>Failed to load Pokémon. Please try again later.</p>
    </div>

    <div v-else-if="filteredPokemon.length === 0" class="no-results">
      <p v-if="showFavoritesOnly && pokemonStore.favorites.length === 0">
        You haven't favorited any Pokémon yet! Click the star on a Pokémon card to add it to your favorites.
      </p>
      <p v-else>No Pokémon found matching your criteria.</p>
    </div>

    <div v-else class="pokemon-grid">
      <div 
        v-for="pokemon in filteredPokemon" 
        :key="pokemon.id" 
        class="pokemon-card"
        @click="navigateTo(`/pokemon/${pokemon.name}`)"
      >
        <div class="favorite-indicator" @click="toggleFavorite(pokemon.name, $event)">
          <span v-if="pokemonStore.isFavorite(pokemon.name)" class="star filled">★</span>
          <span v-else class="star">☆</span>
        </div>
        <div class="image-wrapper">
          <img 
            :src="pokemon.image" 
            :alt="pokemon.name" 
            loading="lazy" 
          />
        </div>
        <div class="pokemon-info">
          <span class="pokemon-id">#{{ String(pokemon.id).padStart(3, '0') }}</span>
          <h3>{{ pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1) }}</h3>
          <div class="pokemon-types">
            <span 
              v-for="type in pokemon.types" 
              :key="type" 
              class="type-tag"
              :style="{ backgroundColor: getTypeColor(type) }"
            >
              {{ type }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.filter-controls {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2.5rem;
  align-items: center;
}

@media (min-width: 600px) {
  .filter-controls {
    flex-direction: row;
    justify-content: center;
  }
}

.search-container {
  width: 100%;
  max-width: 400px;
}

.type-filter {
  width: 100%;
  max-width: 200px;
}

.search-input, .type-select {
  width: 100%;
  padding: 0.8rem;
  border: 2px solid #eee;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.type-select:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
  opacity: 0.7;
}

.fav-toggle-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background-color: var(--white);
  border: 2px solid var(--secondary);
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.fav-toggle-btn:hover {
  background-color: #fff9e6;
}

.fav-toggle-btn.active {
  background-color: var(--secondary);
  color: var(--black);
}

.search-input:focus, .type-select:focus {
  outline: none;
  border-color: var(--primary);
}

.pokemon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 1.5rem;
}

.pokemon-card {
  background-color: var(--white);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);
  cursor: pointer;
  transition: var(--transition);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 1rem;
  position: relative;
}

.pokemon-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
}

.favorite-indicator {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  font-size: 1.5rem;
  z-index: 10;
  cursor: pointer;
  color: var(--secondary);
}

.star.filled {
  color: var(--secondary-dark);
}

.image-wrapper {
  background-color: var(--light-gray);
  width: 100%;
  padding: 1rem 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.image-wrapper img {
  width: 140px;
  height: 140px;
  image-rendering: auto;
}

.pokemon-info {
  text-align: center;
  padding: 0.5rem 1rem;
}

.pokemon-info h3 {
  margin: 0.2rem 0 0.5rem;
  font-size: 1.1rem;
  color: var(--black);
}

.pokemon-id {
  font-size: 0.8rem;
  color: #999;
  font-weight: bold;
}

.pokemon-types {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}

.type-tag {
  font-size: 0.7rem;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  color: white;
  text-transform: uppercase;
  font-weight: bold;
}

.loading, .error, .no-results {
  text-align: center;
  padding: 4rem 0;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 5px solid #eee;
  border-top: 5px solid var(--primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>

