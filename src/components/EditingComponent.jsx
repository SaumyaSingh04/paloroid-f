import React, { useRef, useEffect, useState } from 'react';
import { fabric } from 'fabric';
import { usePolaroid } from '../context/PolaroidContext';
import { useNotification } from './NotificationProvider';
import { frameData } from '../assets/frames/frame-data';
import { useCloudinary } from '../hooks/useCloudinary';
import { exportToPNG, exportToGIF } from '../utils/imageUtils';
import { polaroidAPI } from '../services/api';

const EditingComponent = ({ capturedImage, onBack, onSave }) => {
  const canvasRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const { state, dispatch } = usePolaroid();
  const { uploadFromDataURL, isUploading } = useCloudinary();
  const { showSuccess, showError } = useNotification();
  
  const [filters, setFilters] = useState({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    grayscale: false
  });
  const [caption, setCaption] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (canvasRef.current && capturedImage) {
      initializeFabricCanvas();
    }
    return () => {
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose();
        fabricCanvasRef.current = null;
      }
    };
  }, [capturedImage]);

  const initializeFabricCanvas = () => {
    if (!canvasRef.current) return;
    
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 400,
      height: 500,
      backgroundColor: 'white',
      renderOnAddRemove: false
    });
    
    // Set willReadFrequently for better performance during GIF creation
    canvas.getContext().willReadFrequently = true;
    
    fabricCanvasRef.current = canvas;

    // Add captured image
    fabric.Image.fromURL(capturedImage.imageData, (img) => {
      // Check if canvas still exists before rendering
      if (!fabricCanvasRef.current || !canvasRef.current) return;
      
      img.set({
        left: 20,
        top: 20,
        scaleX: 0.8,
        scaleY: 0.8,
        selectable: true
      });
      fabricCanvasRef.current.add(img);
      fabricCanvasRef.current.renderAll();
    });

    // Add caption text
    const text = new fabric.Text(caption || 'Add caption...', {
      left: 50,
      top: 420,
      fontFamily: 'Arial',
      fontSize: 16,
      fill: '#333'
    });
    canvas.add(text);
  };

  const applyFilters = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const objects = canvas.getObjects('image');
    objects.forEach(img => {
      img.filters = [];
      
      if (filters.brightness !== 0) {
        img.filters.push(new fabric.Image.filters.Brightness({
          brightness: filters.brightness / 100
        }));
      }
      
      if (filters.contrast !== 0) {
        img.filters.push(new fabric.Image.filters.Contrast({
          contrast: filters.contrast / 100
        }));
      }
      
      if (filters.saturation !== 0) {
        img.filters.push(new fabric.Image.filters.Saturation({
          saturation: filters.saturation / 100
        }));
      }
      
      if (filters.grayscale) {
        img.filters.push(new fabric.Image.filters.Grayscale());
      }
      
      img.applyFilters();
    });
    
    canvas.renderAll();
  };

  useEffect(() => {
    applyFilters();
  }, [filters]);

  const updateCaption = (newCaption) => {
    setCaption(newCaption);
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const textObjects = canvas.getObjects('text');
    if (textObjects.length > 0) {
      textObjects[0].set('text', newCaption || 'Add caption...');
      canvas.renderAll();
    }
  };

  const handleExportPNG = async () => {
    if (!fabricCanvasRef.current) return;
    
    try {
      const dataURL = fabricCanvasRef.current.toDataURL('image/png');
      const uploadResult = await uploadFromDataURL(dataURL);
      
      console.log('Upload result:', uploadResult);
      
      const polaroidData = {
        imageUrl: uploadResult.data.url,
        frameType: capturedImage.frameType,
        caption: caption || '',
        animationType: 'none',
        publicId: uploadResult.data.publicId
      };
      
      console.log('Sending polaroid data:', polaroidData);
      
      // Save to database
      const response = await polaroidAPI.create(polaroidData);
      
      dispatch({ type: 'ADD_POLAROID', payload: response.data.data });
      showSuccess('Polaroid saved successfully!');
      onSave && onSave();
    } catch (error) {
      console.error('Save error:', error.response?.data || error);
      showError('Failed to save Polaroid');
      dispatch({ type: 'SET_ERROR', payload: 'Failed to save Polaroid' });
    }
  };

  const handleExportGIF = async () => {
    setIsAnimating(true);
    try {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;
      
      const dataURL = canvas.toDataURL('image/png');
      const uploadResult = await uploadFromDataURL(dataURL);
      
      const polaroidData = {
        imageUrl: uploadResult.data.url,
        frameType: capturedImage.frameType,
        caption,
        animationType: 'tilt',
        publicId: uploadResult.data.publicId
      };
      
      // Save to database
      const response = await polaroidAPI.create(polaroidData);
      
      dispatch({ type: 'ADD_POLAROID', payload: response.data.data });
      showSuccess('Animated Polaroid created successfully!');
      onSave && onSave();
    } catch (error) {
      console.error('Save error:', error);
      showError('Failed to create animated Polaroid');
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create GIF' });
    } finally {
      setIsAnimating(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto">
      {/* Canvas Area */}
      <div className="flex-1">
        <div className={`relative ${frameData[capturedImage?.frameType]?.style} p-4 mx-auto w-fit`}>
          <canvas
            ref={canvasRef}
            className={`${isAnimating ? 'animate-tilt' : ''}`}
          />
        </div>
      </div>

      {/* Controls Panel */}
      <div className="w-full lg:w-80 space-y-6">
        {/* Caption Input */}
        <div>
          <label className="block text-sm font-medium mb-2">Caption</label>
          <input
            type="text"
            value={caption}
            onChange={(e) => updateCaption(e.target.value)}
            placeholder="Add a caption..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Filters */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Filters</h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm mb-1">Brightness</label>
              <input
                type="range"
                min="-50"
                max="50"
                value={filters.brightness}
                onChange={(e) => setFilters(prev => ({ ...prev, brightness: parseInt(e.target.value) }))}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm mb-1">Contrast</label>
              <input
                type="range"
                min="-50"
                max="50"
                value={filters.contrast}
                onChange={(e) => setFilters(prev => ({ ...prev, contrast: parseInt(e.target.value) }))}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm mb-1">Saturation</label>
              <input
                type="range"
                min="-100"
                max="100"
                value={filters.saturation}
                onChange={(e) => setFilters(prev => ({ ...prev, saturation: parseInt(e.target.value) }))}
                className="w-full"
              />
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="grayscale"
                checked={filters.grayscale}
                onChange={(e) => setFilters(prev => ({ ...prev, grayscale: e.target.checked }))}
                className="mr-2"
              />
              <label htmlFor="grayscale" className="text-sm">Grayscale</label>
            </div>
          </div>
        </div>

        {/* Export Options */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Export</h3>
          <div className="space-y-2">
            <button
              onClick={handleExportPNG}
              disabled={isUploading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white py-2 px-4 rounded-md transition-colors"
            >
              {isUploading ? 'Saving...' : 'Save as PNG'}
            </button>
            
            <button
              onClick={handleExportGIF}
              disabled={isUploading || isAnimating}
              className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white py-2 px-4 rounded-md transition-colors"
            >
              {isAnimating ? 'Creating...' : 'Save with Animation Effect'}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-2">
          <button
            onClick={onBack}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-md transition-colors"
          >
            Back to Camera
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditingComponent;