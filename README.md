# Neon Runner

A simple endless runner game built with **Three.js** and **Vite**.

## Features
- Infinite procedural track generation
- Lane-based movement (Left/Center/Right)
- Jump mechanics
- Increasing speed and difficulty
- Score tracking
- Mobile-friendly controls (touch support not implemented yet, uses keyboard)

## How to Run Locally

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

## How to Deploy

### Option 1: Vercel (Recommended)
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in this folder.
3. Follow the prompts (Keep default settings).

### Option 2: Netlify
1. Drag and drop the `dist` folder after running `npm run build`.

### Option 3: GitHub Pages
1. Build the project:
   ```bash
   npm run build
   ```
2. Deploy the `dist` folder to gh-pages branch.

## Controls
- **Arrow Left / Right**: Change Lanes
- **Arrow Up / Space**: Jump
