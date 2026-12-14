// Botones del panel de control de la máquina
export const CONTROL_BUTTONS = {
  joystickBgActive: '#a855f7',
  joystickBgDisabled: '#475569',
  joystickBorder: '#7e22ce',
  joystickShadow: '0 4px 0 #7e22ce, inset 0 2px 0 rgba(255,255,255,0.4)',
  shakeBgActive: '#f59e0b',
  shakeBgDisabled: '#64748b',
  shakeBorder: '#b45309',
  shakeShadow: '0 4px 0 #b45309, inset 0 2px 0 rgba(255,255,255,0.4)',
}

// Tono metálico del mecanismo del gancho (cable, motor, tenazas)
export const METAL = {
  chrome: {
    high: '#f4f6f8',
    mid: '#c8ced6',
    body: '#8b939c',
    low: '#6d747d',
    edge: '#50575f',
    outline: '#18181b',
    rubber: '#1e293b',
  },
  cable: ['#3f454e', '#c8ced6', '#7b838d', '#e6eaee'],
  led: { idle: '#22c55e', busy: '#f59e0b' },
}

// Ranura de monedas y panel de instrucciones de la base
export const COIN_SLOT = {
  bg: '#555',
  border: '#333',
  divider: '#222',
  text: '#aaa',
}

// Superficies y bordes translúcidos compartidos (cápsulas, tarjetas, badges)
export const SURFACES = {
  capsuleBorder: 'rgba(255,255,255,0.3)',
  capsuleGlass: 'rgba(255,255,255,0.4)',
  capsuleHighlight: 'rgba(255,255,255,0.7)',
  capsuleSeam: 'rgba(255,255,255,0.5)',
  capsuleBottomEdge: 'rgba(0,0,0,0.1)',
  cardBg: 'rgba(255,255,255,0.05)',
  cardBorder: 'rgba(255,255,255,0.12)',
  lightboxBg: 'rgba(0,0,0,0.9)',
  glassWash: 'rgba(255,255,255,0.1)',
  coverBadgeBg: 'rgba(0,0,0,0.6)',
}

// Sombras reutilizables
export const SHADOWS = {
  capsuleDrop: '0 4px 6px rgba(0,0,0,0.2)',
  floating: '0 4px 12px rgba(0,0,0,0.35)',
  drawer: '-8px 0 30px rgba(0,0,0,0.45)',
  insetLight: 'inset 0 2px 0 rgba(255,255,255,0.3)',
}

// Colores de feedback / estados
export const STATE_COLORS = {
  error: '#f87171',
  success: '#4ade80',
  white: '#ffffff',
}