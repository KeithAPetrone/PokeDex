export interface PokemonListItem {
  name: string
  id: string
  image: string
  types: string[]
}

export interface PokemonStat {
  name: string
  value: number
  percent: number
}

export interface PokemonType {
  name: string
  color: string
}

export interface PokemonDetail {
  id: number
  name: string
  height: number
  weight: number
  abilities: string
  flavorText: string
  stats: PokemonStat[]
  sprites: {
    front_default: string
    front_shiny: string
    small: string
  }
  types: PokemonType[]
}
