// Enhanced frame configurations with more options
export const enhancedFrameData = {
  classic: {
    id: 'classic',
    name: 'Classic White',
    style: 'border-white border-8 shadow-lg bg-white',
    overlay: '/frames/classic-frame.svg',
    description: 'Traditional white Polaroid frame',
    cssFilter: 'none',
    borderRadius: '2px',
    animation: 'none'
  },
  vintage: {
    id: 'vintage',
    name: 'Vintage Cream',
    style: 'border-yellow-100 border-8 shadow-xl bg-yellow-50',
    overlay: '/frames/vintage-frame.svg',
    description: 'Aged cream-colored frame with vintage feel',
    cssFilter: 'sepia(0.3) contrast(1.1)',
    borderRadius: '2px',
    animation: 'animate-tilt'
  },
  modern: {
    id: 'modern',
    name: 'Modern Minimal',
    style: 'border-gray-200 border-4 shadow-md bg-gray-50',
    overlay: '/frames/modern-frame.svg',
    description: 'Clean, minimal modern frame',
    cssFilter: 'contrast(1.05) brightness(1.02)',
    borderRadius: '8px',
    animation: 'none'
  },
  retro: {
    id: 'retro',
    name: 'Retro Pink',
    style: 'border-pink-200 border-6 shadow-lg bg-pink-50',
    overlay: '/frames/retro-frame.svg',
    description: 'Fun retro pink frame',
    cssFilter: 'hue-rotate(15deg) saturate(1.2)',
    borderRadius: '4px',
    animation: 'animate-bounce-custom'
  },
  neon: {
    id: 'neon',
    name: 'Neon Glow',
    style: 'border-cyan-300 border-4 shadow-lg shadow-cyan-300/50 bg-black',
    overlay: '/frames/neon-frame.svg',
    description: 'Glowing neon frame for night shots',
    cssFilter: 'contrast(1.3) brightness(1.1) saturate(1.4)',
    borderRadius: '2px',
    animation: 'animate-pulse'
  },
  film: {
    id: 'film',
    name: 'Film Noir',
    style: 'border-gray-800 border-6 shadow-2xl bg-gray-900',
    overlay: '/frames/film-frame.svg',
    description: 'Classic film photography style',
    cssFilter: 'grayscale(0.8) contrast(1.2)',
    borderRadius: '0px',
    animation: 'animate-fade'
  },
  gold: {
    id: 'gold',
    name: 'Golden Hour',
    style: 'border-yellow-400 border-6 shadow-xl shadow-yellow-400/30 bg-yellow-50',
    overlay: '/frames/gold-frame.svg',
    description: 'Warm golden frame for sunset vibes',
    cssFilter: 'sepia(0.4) saturate(1.3) brightness(1.1)',
    borderRadius: '4px',
    animation: 'animate-tilt'
  },
  pastel: {
    id: 'pastel',
    name: 'Pastel Dream',
    style: 'border-purple-200 border-6 shadow-lg bg-gradient-to-br from-pink-50 to-purple-50',
    overlay: '/frames/pastel-frame.svg',
    description: 'Soft pastel colors for dreamy photos',
    cssFilter: 'saturate(0.8) brightness(1.05) hue-rotate(10deg)',
    borderRadius: '12px',
    animation: 'animate-bounce-custom'
  }
};

export const getFrameStyle = (frameId) => {
  return enhancedFrameData[frameId]?.style || enhancedFrameData.classic.style;
};

export const getFrameOverlay = (frameId) => {
  return enhancedFrameData[frameId]?.overlay || enhancedFrameData.classic.overlay;
};

export const getFrameFilter = (frameId) => {
  return enhancedFrameData[frameId]?.cssFilter || 'none';
};

export const getFrameAnimation = (frameId) => {
  return enhancedFrameData[frameId]?.animation || 'none';
};

export const getFramesByCategory = () => {
  return {
    classic: ['classic', 'vintage', 'film'],
    modern: ['modern', 'neon', 'pastel'],
    artistic: ['retro', 'gold', 'pastel']
  };
};

// Frame presets for different photo types
export const framePresets = {
  portrait: ['classic', 'vintage', 'pastel'],
  landscape: ['modern', 'film', 'gold'],
  selfie: ['retro', 'neon', 'pastel'],
  group: ['classic', 'modern', 'gold'],
  night: ['neon', 'film', 'modern'],
  outdoor: ['vintage', 'gold', 'classic']
};

export const getRecommendedFrames = (photoType = 'portrait') => {
  return framePresets[photoType] || framePresets.portrait;
};