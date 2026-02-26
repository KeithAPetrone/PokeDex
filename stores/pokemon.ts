import { defineStore } from 'pinia'

export const usePokemonStore = defineStore('pokemon', {
  state: () => ({
    favorites: [] as string[]
  }),
  actions: {
    // We'll call this in a plugin or layout to hydrate our store
    initializeStore() {
      if (process.client) {
        const saved = localStorage.getItem('pokedex-favorites')
        if (saved) {
          try {
            this.favorites = JSON.parse(saved)
          } catch (e) {
            console.error('Failed to parse favorites from localStorage', e)
          }
        }
      }
    },
    toggleFavorite(name: string) {
      const normalizedName = name.toLowerCase()
      const index = this.favorites.indexOf(normalizedName)
      
      if (index === -1) {
        this.favorites.push(normalizedName)
      } else {
        this.favorites.splice(index, 1)
      }

      if (process.client) {
        localStorage.setItem('pokedex-favorites', JSON.stringify(this.favorites))
      }
    },
    isFavorite(name: string) {
      return this.favorites.includes(name.toLowerCase())
    }
  }
})
