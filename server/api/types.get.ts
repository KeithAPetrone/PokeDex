export default defineEventHandler(async (event) => {
  try {
    const response: any = await $fetch('https://pokeapi.co/api/v2/type')
    return response.results.map((type: any) => type.name)
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch types'
    })
  }
})
