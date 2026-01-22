import { useState, useEffect, useCallback } from 'react';

export const usePerformance = () => {
  const [metrics, setMetrics] = useState({
    loadTime: 0,
    renderTime: 0,
    memoryUsage: 0,
    isSlowDevice: false
  });

  useEffect(() => {
    // Detect slow devices
    const detectSlowDevice = () => {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      if (!gl) return true;
      
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
        // Basic heuristic for slow devices
        return renderer.includes('Intel') || renderer.includes('Mali') || renderer.includes('Adreno 3');
      }
      
      return navigator.hardwareConcurrency < 4;
    };

    // Measure performance
    const measurePerformance = () => {
      const navigation = performance.getEntriesByType('navigation')[0];
      const loadTime = navigation ? navigation.loadEventEnd - navigation.fetchStart : 0;
      
      let memoryUsage = 0;
      if ('memory' in performance) {
        memoryUsage = performance.memory.usedJSHeapSize / 1048576; // MB
      }
      
      setMetrics({
        loadTime,
        renderTime: performance.now(),
        memoryUsage,
        isSlowDevice: detectSlowDevice()
      });
    };

    measurePerformance();
  }, []);

  const measureRenderTime = useCallback((label) => {
    const start = performance.now();
    return () => {
      const end = performance.now();
      console.log(`${label} render time: ${end - start}ms`);
    };
  }, []);

  const optimizeForDevice = useCallback(() => {
    if (metrics.isSlowDevice) {
      return {
        quality: 0.7,
        maxWidth: 1280,
        maxHeight: 720,
        enableAnimations: false,
        reducedEffects: true
      };
    }
    
    return {
      quality: 0.9,
      maxWidth: 1920,
      maxHeight: 1080,
      enableAnimations: true,
      reducedEffects: false
    };
  }, [metrics.isSlowDevice]);

  return {
    metrics,
    measureRenderTime,
    optimizeForDevice
  };
};