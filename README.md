# MMORPG

Projeto de MMORPG 3D em navegador, construído com **Three.js + TypeScript + Vite**.

## Executar localmente

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Controles

- **WASD** ou setas: movimentar
- **Mouse**: direcionar o personagem
- **Roda do mouse**: aproximar/afastar a câmera

## Estrutura atual

- `src/core`: motor, entrada e eventos
- `src/world`: geração procedural e construção da masmorra
- `src/entities`: personagem do jogador
- `src/main.ts`: inicialização e integração do jogo

A base abre uma masmorra procedural com salas, corredores, paredes, ponto de início e sala do chefe.
