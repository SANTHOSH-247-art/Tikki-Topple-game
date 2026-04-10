# 🗿 Tiki Topple: Premium Digital Implementation

![Tiki Topple Hero](https://via.placeholder.com/1200x400/121418/d4a373?text=Tiki+Topple+-+Digital+Board+Game)

A production-ready, competition-grade digital implementation of the Tiki Topple board game. This project merges unbreakable game-theory mechanics with an ultra-premium, 3D-styled physical UI layout. Designed specifically for speed, visual immersion, and strategic multiplayer fun.

## ✨ Hackathon "Wow Factor" Features

* **3D Physical Tabletop UI:** Tokens rendered as extruded, physically responsive coins using CSS `rotateX` isometric mathematics and deep layered `box-shadow` techniques.
* **Synthetic Web Audio API Engine:** 🎵 **Zero external assets.** All interaction sounds (Clicks, Wooden Clacks, and custom A-Major Arpeggio win fanfares) are artificially synthesized at runtime using JavaScript waveforms.
* **Move Preview "Ghosts":** 👻 Hovering over valid moves projects a slightly blurred, semitransparent token ghost into its exact future track and stack position calculating height dynamically.
* **Zustand Headless Engine:** Game logic is strictly isolated from the UI, protecting the immutable `GameEngine` from any rendering faults.
* **Auto-Algorithmic AI:** Includes an AI opponent that evaluates a specialized node tree using greedy heuristics (prioritizing high stack positions and ownership).

---

## 📝 Game Rules & Mechanics

The game centers around a **single horizontal play board** housing a conceptual **vertical stack of tokens**. Players must use strategy to advance the tokens up the track while controlling the unified stack layout.

- **Stack Layout**: All tokens conceptually reside in a single vertical stack order. Only the **top 1 to 3** tokens of this global stack can be interacted with.
- **Track Layout**: While tokens maintain stack order, they independently occupy positions (0 to N) on the board's track.

### 🎮 Turn Actions
On your turn, you must take one of two actions:

1. **Move Forward**: Take the top 1, 2, or 3 tokens of the stack and advance their track position by +1 space. Their relative vertical order in the stack remains unchanged.
2. **Reorder Top**: Select the top 2 or 3 tokens in the stack and functionally rearrange their vertical placement order on top of the stack. (No track position changes).

### 🏆 Scoring
The game ends when all tokens reach the end of the track or `maxTurns` is reached. Tokens are scored based on their track ranking:
1. **Primary Metric**: The highest physical track position.
2. **Tie-Breaker**: If occupying the same track position, tokens higher up in the absolute vertical stack order rank higher.

---

## 🚀 How to Run Locally

You need Node.js installed to run this project.

1. **Install the dependencies:**
   ```bash
   npm install
   ```
2. **Start the development server:**
   ```bash
   npm run dev
   ```
3. **Play the game:** Open `http://localhost:5173` in your browser.

---

## 🏗️ Architecture Layering

The codebase is strictly separated into a headless data engine and a rendering component layer.

* `GameEngine` (`src/store/gameStore.ts`): Built with Zustand. Enforces strict game rules. Tokens are tracked through `tokens` (array enforcing stack order) and `positions` (record dictionary mapping indices to track spaces).
* `AI Module` (`src/engine/ai.ts`): Analyzes the generated node-tree game states based on an advanced greedy heuristic, weighing positions exponentially vs stack-level height priorities.
* `Synthetic Audio` (`src/engine/sound.ts`): A custom Web Audio implementation managing multi-channel waveform playback for click and clack interactions.
* `View Layer` (`src/App.tsx`, `components/GameBoard.tsx`): Built with React, Canvas Confetti, and Framer Motion. Renders the game logic matching the physical desktop board feel. Z-index layering naturally conforms to the abstracted index list produced by the Store.
