import { defineConfig } from "vite";

// O projeto é publicado em https://joprozim.github.io/MMORPG/.
// O base precisa incluir o nome do repositório para que JS e CSS
// compilados sejam carregados pelo caminho correto no GitHub Pages.
export default defineConfig({
  base: "/MMORPG/",
});
