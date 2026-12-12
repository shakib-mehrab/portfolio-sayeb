// Colour sets for each world, taken from the Aura gradient recipes (auragradients.vercel.app, Nebula set).
// deep: shadow side · mid: main body · light: highlights · glow: atmosphere and rim light.
export type Palette = { deep: string; mid: string; light: string; glow: string };

export const palettes: Record<string, Palette> = {
  // Starlit Abyss: indigo void with a distant glow
  starlitAbyss: { deep: '#1e1b4b', mid: '#4f46e5', light: '#c7d2fe', glow: '#38bdf8' },
  // Orion Drift: cold blue-white glow
  orionDrift: { deep: '#0c2a43', mid: '#38bdf8', light: '#e0f2fe', glow: '#818cf8' },
  // Golden Dawn: solar flares condensing into molten gold
  goldenDawn: { deep: '#9a3412', mid: '#d97706', light: '#fbbf24', glow: '#fff7d6' },
  // Galactic Bloom: teal and magenta nebula clouds
  galacticBloom: { deep: '#134e4a', mid: '#14b8a6', light: '#e879f9', glow: '#6366f1' },
  // Sunset Orchid: purple and tangerine colliding at the horizon
  sunsetOrchid: { deep: '#3b0764', mid: '#a855f7', light: '#fb923c', glow: '#fde68a' },
  // Aurora Borealis: emerald and cyan curtains over a midnight sky
  aurora: { deep: '#022c22', mid: '#10b981', light: '#22d3ee', glow: '#a7f3d0' },
  // Quiet Glow: a single soft cyan presence in darkness
  quietGlow: { deep: '#0b2b2a', mid: '#2d8c89', light: '#99f6e4', glow: '#e6fffb' },
};

export const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
