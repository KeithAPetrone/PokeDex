# PokéDex

A modern, responsive Pokémon information website built with Nuxt 3, TypeScript, and Pinia.

## 🚀 Features

- **Dynamic Landing Page**: Displays an initial list of 60 Pokémon with thumbnails and names.
- **Advanced Search**: Server-side search filter that allows users to find any Pokémon in the database by name.
- **Type Filtering**: Filter Pokémon by their primary types.
- **Detailed Profiles**: Individual pages for each Pokémon featuring:
  - High-quality official artwork.
  - **Shiny Toggle**: Switch between normal and shiny versions.
  - Physical stats (Height, Weight).
  - Formatted abilities (Capitalized and comma-delimited).
  - Base stats visualization with dynamic progress bars.
  - Flavor text description.
- **Favorites System**: Save your favorite Pokémon! Favorites are persisted using Pinia and LocalStorage.
- **Responsive Design**: Fully custom Vanilla CSS (no libraries) ensuring a great experience on mobile and desktop.

## 🛠️ Tech Stack

- **Framework**: [Nuxt 3](https://nuxt.com/) (Vue 3 + Nitro)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **State Management**: [Pinia](https://pinia.vuejs.org/)
- **API**: [PokéAPI](https://pokeapi.co/)
- **Styling**: Vanilla CSS (CSS Variables, Flexbox, Grid)

## 📦 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/KeithAPetrone/PokeDex.git
   cd PokeDex
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run in development mode**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Build for production**:
   ```bash
   npm run build
   ```

## 🧠 Architectural Choices

- **Server-Side API**: Search and filtering are handled by Nuxt server routes (`/server/api`). This ensures that the search functionality can access the entire database (1000+ entries) rather than just the items currently loaded on the client.
- **Debounced Search**: Implemented a 300ms debounce on the search input to optimize API calls and performance while typing.
- **Custom Utility logic**: All Pokémon data formatting (like the comma-delimited abilities and height/weight conversion) is handled on the server side to keep the frontend components lean and focused on UI.
- **Zero Styling Libraries**: The project uses exclusively custom CSS to demonstrate a strong understanding of layout, responsiveness, and design principles without relying on external frameworks.
- **Pinia for State Management**: Used Pinia to manage the favorites list, ensuring that the state is reactive and persists across sessions with LocalStorage.

## 📸 Screenshots
<img src="screenshot.png" alt="PokéDex Screenshot" width="300"/>