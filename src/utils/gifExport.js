import GIF from 'gif.js';

export class GifExporter {
  constructor(options = {}) {
    this.gif = new GIF({
      workers: 2,
      quality: 10,
      width: options.width || 400,
      height: options.height || 500,
      workerScript: '/gif.worker.js', // You'll need to copy this from node_modules
      ...options
    });
  }

  async createAnimatedPolaroid(stageRef, animationType = 'tilt', duration = 2000) {
    return new Promise((resolve, reject) => {
      const stage = stageRef.current;
      if (!stage) {
        reject(new Error('Stage reference not found'));
        return;
      }

      const frames = this.generateAnimationFrames(animationType);
      let frameIndex = 0;

      const addFrame = () => {
        if (frameIndex >= frames.length) {
          this.gif.render();
          return;
        }

        const frame = frames[frameIndex];
        
        // Apply animation transform
        stage.rotation(frame.rotation || 0);
        stage.scaleX(frame.scaleX || 1);
        stage.scaleY(frame.scaleY || 1);
        stage.opacity(frame.opacity || 1);
        stage.batchDraw();

        // Convert stage to canvas
        const canvas = stage.toCanvas();
        
        // Add frame to GIF
        this.gif.addFrame(canvas, { delay: frame.delay || 200 });
        
        frameIndex++;
        setTimeout(addFrame, 50); // Small delay between frame captures
      };

      this.gif.on('finished', (blob) => {
        // Reset stage to original state
        stage.rotation(0);
        stage.scaleX(1);
        stage.scaleY(1);
        stage.opacity(1);
        stage.batchDraw();
        
        resolve(blob);
      });

      this.gif.on('error', reject);
      
      addFrame();
    });
  }

  generateAnimationFrames(type) {
    switch (type) {
      case 'tilt':
        return [
          { rotation: 0, delay: 300 },
          { rotation: -2, delay: 200 },
          { rotation: 2, delay: 200 },
          { rotation: -1, delay: 200 },
          { rotation: 1, delay: 200 },
          { rotation: 0, delay: 300 }
        ];
      
      case 'fade':
        return [
          { opacity: 1, scaleX: 1, scaleY: 1, delay: 300 },
          { opacity: 0.7, scaleX: 1.02, scaleY: 1.02, delay: 200 },
          { opacity: 0.5, scaleX: 1.05, scaleY: 1.05, delay: 200 },
          { opacity: 0.7, scaleX: 1.02, scaleY: 1.02, delay: 200 },
          { opacity: 1, scaleX: 1, scaleY: 1, delay: 300 }
        ];
      
      case 'bounce':
        return [
          { rotation: -1, scaleY: 1, delay: 200 },
          { rotation: 1, scaleY: 0.95, delay: 150 },
          { rotation: 0, scaleY: 1.05, delay: 150 },
          { rotation: -0.5, scaleY: 0.98, delay: 150 },
          { rotation: 0, scaleY: 1, delay: 200 }
        ];
      
      default:
        return [{ rotation: 0, delay: 500 }];
    }
  }

  async createCollageGif(polaroids, canvasSize = { width: 600, height: 400 }) {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvasSize.width;
      canvas.height = canvasSize.height;
      const ctx = canvas.getContext('2d');

      const frames = [];
      const totalFrames = 20;
      
      // Generate frames with polaroids dropping in
      for (let i = 0; i <= totalFrames; i++) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        polaroids.forEach((polaroid, index) => {
          const progress = Math.max(0, Math.min(1, (i - index * 3) / 10));
          const easeProgress = this.easeOutBounce(progress);
          
          if (progress > 0) {
            const startY = -100;
            const endY = polaroid.position?.y || 50 + (index * 30);
            const currentY = startY + (endY - startY) * easeProgress;
            
            const rotation = (1 - easeProgress) * (index % 2 === 0 ? -10 : 10);
            const scale = 0.8 + (0.2 * easeProgress);
            
            ctx.save();
            ctx.translate(polaroid.position?.x || 50 + (index * 30), currentY);
            ctx.rotate((rotation * Math.PI) / 180);
            ctx.scale(scale, scale);
            
            // Draw polaroid (simplified representation)
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-75, -90, 150, 180);
            ctx.fillStyle = '#f0f0f0';
            ctx.fillRect(-65, -80, 130, 130);
            
            ctx.restore();
          }
        });
        
        frames.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      }
      
      // Create GIF from frames
      frames.forEach((frame, index) => {
        const frameCanvas = document.createElement('canvas');
        frameCanvas.width = canvas.width;
        frameCanvas.height = canvas.height;
        const frameCtx = frameCanvas.getContext('2d');
        frameCtx.putImageData(frame, 0, 0);
        
        this.gif.addFrame(frameCanvas, { delay: index < frames.length - 5 ? 100 : 500 });
      });
      
      this.gif.on('finished', resolve);
      this.gif.on('error', reject);
      this.gif.render();
    });
  }

  easeOutBounce(t) {
    if (t < 1 / 2.75) {
      return 7.5625 * t * t;
    } else if (t < 2 / 2.75) {
      return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
    } else if (t < 2.5 / 2.75) {
      return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
    } else {
      return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
    }
  }
}

export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};