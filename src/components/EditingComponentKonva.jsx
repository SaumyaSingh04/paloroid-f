import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Text as KonvaText, Transformer } from 'react-konva';
import { usePolaroid } from '../context/PolaroidContext';
import { useNotification } from './NotificationProvider';
import { frameData } from '../assets/frames/frame-data';
import { useCloudinary } from '../hooks/useCloudinary';
import { exportToPNG, exportToGIF } from '../utils/imageUtils';
import useImage from 'use-image';

// Konva Image Component
const EditableImage = ({ src, isSelected, onSelect, onChange }) => {
  const [image] = useImage(src);
  const imageRef = useRef();
  const trRef = useRef();

  useEffect(() => {
    if (isSelected) {
      trRef.current.nodes([imageRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  return (
    <>
      <KonvaImage
        ref={imageRef}
        image={image}
        x={50}
        y={50}
        width={300}
        height={300}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => {
          onChange({
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
        onTransformEnd={(e) => {
          const node = imageRef.current;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();
          
          node.scaleX(1);
          node.scaleY(1);
          
          onChange({
            x: node.x(),
            y: node.y(),
            width: Math.max(5, node.width() * scaleX),
            height: Math.max(5, node.height() * scaleY),
            rotation: node.rotation(),
          });
        }}
      />
      {isSelected && (
        <Transformer
          ref={trRef}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 5 || newBox.height < 5) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </>
  );
};

// Konva Text Component
const EditableText = ({ text, isSelected, onSelect, onChange }) => {
  const textRef = useRef();
  const trRef = useRef();

  useEffect(() => {
    if (isSelected) {
      trRef.current.nodes([textRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  return (
    <>
      <KonvaText
        ref={textRef}
        text={text}
        x={50}
        y={380}
        fontSize={18}
        fontFamily="Kalam"
        fill="#333"
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => {
          onChange({
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
        onTransformEnd={(e) => {
          const node = textRef.current;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();
          
          node.scaleX(1);
          node.scaleY(1);
          
          onChange({
            x: node.x(),
            y: node.y(),
            fontSize: Math.max(5, node.fontSize() * scaleX),
            rotation: node.rotation(),
          });
        }}
      />
      {isSelected && (
        <Transformer
          ref={trRef}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 5 || newBox.height < 5) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </>
  );
};

const EditingComponentKonva = ({ capturedImage, onBack, onSave }) => {
  const stageRef = useRef(null);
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
  const [selectedId, setSelectedId] = useState(null);
  const [animationType, setAnimationType] = useState('tilt');
  const [previewAnimation, setPreviewAnimation] = useState(false);

  const checkDeselect = (e) => {
    const clickedOnEmpty = e.target === e.target.getStage();
    if (clickedOnEmpty) {
      setSelectedId(null);
    }
  };

  const handlePreviewAnimation = () => {
    setPreviewAnimation(true);
    setTimeout(() => setPreviewAnimation(false), 2000);
  };

  const handleExportPNG = async () => {
    if (!stageRef.current) return;
    
    try {
      const dataURL = stageRef.current.toDataURL({ pixelRatio: 2 });
      const uploadResult = await uploadFromDataURL(dataURL);
      
      const polaroidData = {
        imageUrl: uploadResult.secure_url,
        frameType: capturedImage.frameType,
        caption,
        filters,
        createdAt: new Date().toISOString()
      };
      
      dispatch({ type: 'ADD_POLAROID', payload: polaroidData });
      showSuccess('Polaroid saved successfully! 🎉');
      onSave && onSave();
    } catch (error) {
      showError('Failed to save Polaroid');
      dispatch({ type: 'SET_ERROR', payload: 'Failed to save Polaroid' });
    }
  };

  const handleExportGIF = async () => {
    setIsAnimating(true);
    try {
      const frames = [];
      const stage = stageRef.current;
      
      // Create animation frames based on selected animation type
      const animationFrames = {
        tilt: [0, -2, 2, -1, 1, 0, -1, 1, 0, 0],
        fade: [1, 0.9, 0.8, 0.7, 0.8, 0.9, 1, 0.9, 0.8, 1],
        bounce: [0, -5, -10, -5, 0, 5, 10, 5, 0, 0]
      };
      
      const frameValues = animationFrames[animationType] || animationFrames.tilt;
      
      for (let i = 0; i < frameValues.length; i++) {
        const value = frameValues[i];
        
        if (animationType === 'tilt') {
          stage.rotation(value);
        } else if (animationType === 'fade') {
          stage.opacity(value);
        } else if (animationType === 'bounce') {
          stage.y(value);
        }
        
        stage.batchDraw();
        frames.push(stage.toDataURL());
        
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      // Reset stage
      stage.rotation(0);
      stage.opacity(1);
      stage.y(0);
      stage.batchDraw();
      
      const gifBlob = await exportToGIF(frames, { delay: 200 });
      const uploadResult = await uploadFromDataURL(URL.createObjectURL(gifBlob));
      
      const polaroidData = {
        imageUrl: uploadResult.secure_url,
        frameType: capturedImage.frameType,
        caption,
        filters,
        isAnimated: true,
        animationType,
        createdAt: new Date().toISOString()
      };
      
      dispatch({ type: 'ADD_POLAROID', payload: polaroidData });
      showSuccess('Animated Polaroid created successfully! 🎆');
      onSave && onSave();
    } catch (error) {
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
        <div className={`relative mx-auto w-fit p-4 ${frameData[capturedImage?.frameType]?.style} ${previewAnimation ? `animate-${animationType}` : ''}`}>
          <Stage
            ref={stageRef}
            width={400}
            height={500}
            onMouseDown={checkDeselect}
            onTouchStart={checkDeselect}
          >
            <Layer>
              {capturedImage && (
                <EditableImage
                  src={capturedImage.imageData}
                  isSelected={selectedId === 'image'}
                  onSelect={() => setSelectedId('image')}
                  onChange={() => {}}
                />
              )}
              
              <EditableText
                text={caption || 'Add caption...'}
                isSelected={selectedId === 'text'}
                onSelect={() => setSelectedId('text')}
                onChange={() => {}}
              />
            </Layer>
          </Stage>
          
          {/* Animation Preview Indicator */}
          {previewAnimation && (
            <div className="absolute top-2 left-2 bg-purple-500 text-white px-2 py-1 rounded text-xs">
              Preview: {animationType}
            </div>
          )}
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
            onChange={(e) => setCaption(e.target.value)}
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

        {/* Animation Controls */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Animation</h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm mb-2">Animation Type</label>
              <select
                value={animationType}
                onChange={(e) => setAnimationType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="tilt">Tilt</option>
                <option value="fade">Fade</option>
                <option value="bounce">Bounce</option>
              </select>
            </div>
            
            <button
              onClick={handlePreviewAnimation}
              disabled={previewAnimation}
              className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white py-2 px-4 rounded-md transition-colors"
            >
              {previewAnimation ? 'Previewing...' : 'Preview Animation'}
            </button>
          </div>
        </div>

        {/* Export Options */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Export</h3>
          <div className="space-y-2">
            <button
              onClick={handleExportPNG}
              disabled={isUploading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2"
            >
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Saving...
                </>
              ) : (
                <>
                  🖼️ Save as PNG
                </>
              )}
            </button>
            
            <button
              onClick={handleExportGIF}
              disabled={isUploading || isAnimating}
              className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2"
            >
              {isAnimating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Creating GIF...
                </>
              ) : (
                <>
                  🎆 Save as Animated GIF
                </>
              )}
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

export default EditingComponentKonva;