import { PokemonListItem } from '../types'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const limit = (query.limit as string) || '60'
  const type = query.type as string
  const names = query.names as string
  const search = (query.search as string || '').toLowerCase().trim()
  
  try {
    let results: any[] = []
    
    if (names === 'none') {
      return { results: [] as PokemonListItem[] }
    }
    
    if (names) {
      // If specific names are requested, use those
      results = names.split(',').filter(Boolean).map(name => ({
        name: name,
        url: `https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}/`
      }))
    } else if (type && type !== 'all') {
      const response: any = await $fetch(`https://pokeapi.co/api/v2/type/${type}`)
      let pokemon = response.pokemon.map((p: any) => p.pokemon)
      if (search) {
        pokemon = pokemon.filter((p: any) => p.name.includes(search))
      }
      results = pokemon.slice(0, parseInt(limit))
    } else if (search) {
      // If searching globally, fetch all and filter by name
      const response: any = await $fetch('https://pokeapi.co/api/v2/pokemon?limit=2000')
      results = response.results
        .filter((p: any) => p.name.includes(search))
        .slice(0, parseInt(limit))
    } else {
      const response: any = await $fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limit}`)
      results = response.results
    }
    
    // Process results to include IDs, sprite URLs, and types
    const pokemonData: PokemonListItem[] = await Promise.all(
      results.map(async (pokemon: any) => {
        const id = pokemon.url.split('/').filter(Boolean).pop()
        const details: any = await $fetch(`https://pokeapi.co/api/v2/pokemon/${id}`)
        return {
          name: pokemon.name,
          id: id,
          image: details.sprites.other['official-artwork'].front_default || details.sprites.front_default,
          types: details.types.map((t: any) => t.type.name)
        }
      })
    )
    
    return {
      results: pokemonData
    }
  } catch (error) {
    console.error(error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch Pokémon list'
    })
  }
})
