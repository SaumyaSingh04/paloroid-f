import html2canvas from 'html2canvas';
import GIF from 'gif.js';

export const exportToPNG = async (element) => {
  const canvas = await html2canvas(element);
  return canvas.toDataURL('image/png');
};

export const exportToGIF = async (frames, options = {}) => {
  // Simple fallback - just return the first frame as static image if GIF fails
  try {
    return new Promise((resolve, reject) => {
      const gif = new GIF({
        workers: 1, // Reduce workers
        quality: 30, // Lower quality for speed
        width: options.width || 400,
        height: options.height || 500,
        repeat: 0
      });

      const timeout = setTimeout(() => {
        console.warn('GIF timeout, returning first frame as fallback');
        // Return first frame as fallback
        resolve(new Blob([frames[0]], { type: 'image/png' }));
      }, 10000); // 10 second timeout

      frames.forEach((frameData) => {
        const img = new Image();
        img.onload = () => {
          gif.addFrame(img, { delay: 500 });
          if (gif.frames.length === frames.length) {
            gif.render();
          }
        };
        img.src = frameData;
      });

      gif.on('finished', (blob) => {
        clearTimeout(timeout);
        console.log('✅ GIF created successfully, size:', blob.size, 'bytes');
        resolve(blob);
      });
      
      gif.on('error', reject);
    });
  } catch (error) {
    console.error('GIF creation failed, using first frame:', error);
    return new Blob([frames[0]], { type: 'image/png' });
  }
};