import { PokemonDetail } from '../../types'

export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'name')
  
  if (!name) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing Pokémon name'
    })
  }

  try {
    const [data, species]: [any, any] = await Promise.all([
      $fetch(`https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}`),
      $fetch(`https://pokeapi.co/api/v2/pokemon-species/${name.toLowerCase()}`).catch(() => null)
    ])
    
    // Format abilities
    const abilities = data.abilities
      .map((a: any) => {
        const abilityName = a.ability.name
        return abilityName.charAt(0).toUpperCase() + abilityName.slice(1)
      })
      .join(', ')

    // Get flavor text in English
    const flavorText = species?.flavor_text_entries
      .find((entry: any) => entry.language.name === 'en')
      ?.flavor_text.replace(/\f/g, ' ') || 'No description available.'

    // Map stats
    const stats = data.stats.map((s: any) => ({
      name: s.stat.name.replace('-', ' '),
      value: s.base_stat,
      percent: Math.min(100, (s.base_stat / 255) * 100) // 255 is max base stat
    }))

    const detail: PokemonDetail = {
      id: data.id,
      name: data.name.charAt(0).toUpperCase() + data.name.slice(1),
      height: data.height,
      weight: data.weight,
      abilities: abilities,
      flavorText,
      stats,
      sprites: {
        front_default: data.sprites.other['official-artwork'].front_default || data.sprites.front_default,
        front_shiny: data.sprites.other['official-artwork'].front_shiny || data.sprites.front_shiny,
        small: data.sprites.front_default
      },
      types: data.types.map((t: any) => ({
        name: t.type.name,
        color: getTypeColor(t.type.name)
      }))
    }

    return detail
  } catch (error) {
    throw createError({
      statusCode: 404,
      statusMessage: `Pokémon not found: ${name}`
    })
  }
})
