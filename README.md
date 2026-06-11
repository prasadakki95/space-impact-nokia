# SPACE IMPACT

A faithful browser recreation of the classic Nokia **Space Impact** (1998–2003), rendered on a monochrome "LCD" canvas inside a Nokia 3310 shell. Pure HTML5 Canvas + Web Audio — no game engine, no asset files, no backend.

**Live:** [space-impact-sage.vercel.app](https://space-impact-sage.vercel.app)

## Local Development

```bash
npm install && npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy

```bash
vercel --prod
```

The app is a fully static Next.js export (`output: 'export'`) — zero server code.

## Controls

| Key | Action |
|---|---|
| Arrow Up / W | Move ship up |
| Arrow Down / S | Move ship down |
| Arrow Left / A | Move ship left |
| Arrow Right / D | Move ship right |
| Spacebar | Fire |
| P | Pause / Resume |
| M | Mute / Unmute sound |

On touch devices, an on-screen D-pad and fire button appear below the phone.

## Gameplay

- 3 distinct levels (scouts → V-formation fighters → dense mixed waves), each capped by a boss fight — then it loops forever with increasing speed (up to ×2.5)
- Power-ups drop from defeated enemies: Double Shot `||`, Shield `O`, Speed Boost `>>`, Bomb `*`
- All sound effects synthesized live with the Web Audio API
- High score persisted in `localStorage`

## Screenshots

_Coming soon._

## Tech

- Next.js 14 (App Router, static export) + TypeScript
- HTML5 Canvas, fixed-timestep `requestAnimationFrame` loop
- Tailwind CSS for the phone chrome
- Web Audio API oscillator synthesis

---

*Built with love for the Nokia 3310 era.*
