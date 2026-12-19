# ❄️ DINO FREEZE BLAST 🦖

A commercial-grade 2D/2.5D arcade water & ice blaster game inspired by modern entertainment center arcade cabinets. Built with **React 19**, **TypeScript**, **Vite**, **HTML5 Canvas**, and the **Web Audio API**.

---

## 🎮 Gameplay Overview

Control a futuristic **Water/Ice Cannon** at the bottom of the arena and aim streams of magical frost water at playful Dinosaurs and flying Dragons!

**Core Arcade Loop:**
`Aim → Water Stream → Chill → 100% Frozen Ice Statue → Dramatic Shatter → Combo & Crystal Rewards!`

### Features
- **5 Themed 2.5D Worlds**: Dino Valley, Frozen Mountain, Dragon Kingdom, Lava Island, and Crystal Cave with multi-layer parallax and depth scaling.
- **14 Original Cute Characters**: 7 Dinosaurs (Baby Raptor, Speedy Raptor, Triceratops, Stegosaurus, Ankylosaurus, T-Rex, Mega Dino) & 7 Dragons (Baby Dragon, Flying Dragon, Ice Dragon, Rainbow Dragon, Fire Dragon, Crystal Dragon, Mega Ice Dragon Boss).
- **Rich Movement Patterns**: Walking, Zig-Zag, Jumping, Dodging, Flying, Diving, Swarming, and Multi-Phase Bosses.
- **5 Unlockable & Upgradeable Cannons**: Water Cannon, Ice Cannon, Rainbow Cannon, Crystal Cannon, and Dragon Cannon — unlocked and upgraded by watching rewarded videos. Stronger cannons need more.
- **7 Collectible Power-Ups**: Mega Freeze, Water Storm, Rapid Freeze, Shield Restore, Score Multiplier (2x), Crystal Bonus, and Ice Bomb.
- **Super Freeze Blast**: Watch a rewarded video to slow time, unleash an arctic shockwave, freeze every creature on screen into solid ice statues, and shatter them simultaneously, boss included. The game offers it when the arena gets crowded or the boss closes in.
- **Rewarded videos**: Set your AdSense ID in `src/config/adConfig.ts` (needs H5 Games Ads access). Until then, players get a 5-second wait instead of a video.
- **Synthesized Web Audio Arcade Sound Engine**: Custom procedural sound effects and 5 distinct level music loops with zero external audio file dependencies.

---

## 🚀 Local Installation & Development

```bash
# 1. Install dependencies
npm install

# 2. Start development server (http://localhost:3000)
npm run dev

# 3. Build production bundle (outputs to dist/)
npm run build
```

---

## 🌐 Deploying to Vercel (Recommended)

This project includes a pre-configured `vercel.json` for instant 1-click deployments:

### Option A: Vercel Dashboard (Fastest)
1. Go to [vercel.com/new](https://vercel.com/new).
2. Import the `dino-freeze-blast` repository from your GitHub account.
3. Framework Preset will auto-detect **Vite**.
4. Click **Deploy**. Vercel will build and deploy the game in under 30 seconds!

### Option B: Vercel CLI
```bash
npx vercel
```

---

## 🌐 Deploying to Netlify

This project includes a pre-configured `netlify.toml` for seamless Netlify deployments:

### Option A: Netlify Git Deployment (Recommended)
1. Open [app.netlify.com](https://app.netlify.com).
2. Click **Add new site → Import an existing project** and select GitHub.
3. Choose the `dino-freeze-blast` repository.
4. Netlify will automatically detect settings from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Click **Deploy dino-freeze-blast**.

### Option B: Netlify Drag & Drop
1. Run `npm run build` to generate the `dist` directory.
2. Open [app.netlify.com/drop](https://app.netlify.com/drop).
3. Drag and drop the `dist/` folder directly.
