import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Text as KonvaText, Transformer } from 'react-konva';
import { usePolaroid } from '../context/PolaroidContext';
import { useNotification } from './NotificationProvider';
import { frameData } from '../assets/frames/frame-data';
import { useCloudinary } from '../hooks/useCloudinary';
import { GifExporter, downloadBlob } from '../utils/gifExport';
import { polaroidAPI } from '../services/api';
import useImage from 'use-image';

const EnhancedEditingComponent = ({ capturedImage, onBack, onSave }) => {
  const stageRef = useRef(null);
  const { state, dispatch } = usePolaroid();
  const { uploadFromDataURL, isUploading } = useCloudinary();
  const { showSuccess, showError } = useNotification();
  
  const [filters, setFilters] = useState({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    grayscale: false,
    sepia: false,
    blur: 0
  });
  const [caption, setCaption] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [animationType, setAnimationType] = useState('tilt');
  const [previewAnimation, setPreviewAnimation] = useState(false);

  const EditableImage = ({ src, isSelected, onSelect }) => {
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
          filters={[
            ...(filters.grayscale ? [window.Konva.Filters.Grayscale] : []),
            ...(filters.sepia ? [window.Konva.Filters.Sepia] : []),
            ...(filters.blur > 0 ? [window.Konva.Filters.Blur] : [])
          ]}
          blurRadius={filters.blur}
          brightness={filters.brightness / 100}
          contrast={filters.contrast / 100}
        />
        {isSelected && <Transformer ref={trRef} />}
      </>
    );
  };

  const EditableText = ({ text, isSelected, onSelect }) => {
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
        />
        {isSelected && <Transformer ref={trRef} />}
      </>
    );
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
      showSuccess('Polaroid saved! 🎉');
      onSave && onSave();
    } catch (error) {
      showError('Failed to save Polaroid');
    }
  };

  const handleExportGIF = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      showSuccess('Creating animated GIF... ⏳');
      
      const gifExporter = new GifExporter({
        width: 400,
        height: 500,
        quality: 10
      });
      
      const gifBlob = await gifExporter.createAnimatedPolaroid(stageRef, animationType, 2000);
      
      // Convert blob to file for upload
      const gifFile = new File([gifBlob], `polaroid-${Date.now()}.gif`, { type: 'image/gif' });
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
      
      const saveResponse = await polaroidAPI.create(polaroidData);
      dispatch({ type: 'ADD_POLAROID', payload: saveResponse.data });
      showSuccess('Animated Polaroid created! 🎆');
      onSave && onSave();
    } catch (error) {
      console.error('GIF export error:', error);
      showError('Failed to create GIF');
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto">
      <div className="flex-1">
        <div className={`relative mx-auto w-fit p-4 ${frameData[capturedImage?.frameType]?.style} ${previewAnimation ? `animate-${animationType}` : ''}`}>
          <Stage
            ref={stageRef}
            width={400}
            height={500}
            onMouseDown={(e) => {
              if (e.target === e.target.getStage()) setSelectedId(null);
            }}
          >
            <Layer>
              {capturedImage && (
                <EditableImage
                  src={capturedImage.imageData}
                  isSelected={selectedId === 'image'}
                  onSelect={() => setSelectedId('image')}
                />
              )}
              
              <EditableText
                text={caption || 'Add caption...'}
                isSelected={selectedId === 'text'}
                onSelect={() => setSelectedId('text')}
              />
            </Layer>
          </Stage>
        </div>
      </div>

      <div className="w-full lg:w-80 space-y-6">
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

        <div>
          <h3 className="text-lg font-semibold mb-3">Filters</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm mb-1">Brightness ({filters.brightness})</label>
              <input
                type="range"
                min="-50"
                max="50"
                value={filters.brightness}
                onChange={(e) => setFilters(prev => ({ ...prev, brightness: parseInt(e.target.value) }))}
                className="w-full accent-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm mb-1">Contrast ({filters.contrast})</label>
              <input
                type="range"
                min="-50"
                max="50"
                value={filters.contrast}
                onChange={(e) => setFilters(prev => ({ ...prev, contrast: parseInt(e.target.value) }))}
                className="w-full accent-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm mb-1">Blur ({filters.blur})</label>
              <input
                type="range"
                min="0"
                max="10"
                value={filters.blur}
                onChange={(e) => setFilters(prev => ({ ...prev, blur: parseInt(e.target.value) }))}
                className="w-full accent-blue-500"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="grayscale"
                  checked={filters.grayscale}
                  onChange={(e) => setFilters(prev => ({ ...prev, grayscale: e.target.checked }))}
                  className="mr-2 accent-blue-500"
                />
                <label htmlFor="grayscale" className="text-sm">Grayscale</label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="sepia"
                  checked={filters.sepia}
                  onChange={(e) => setFilters(prev => ({ ...prev, sepia: e.target.checked }))}
                  className="mr-2 accent-blue-500"
                />
                <label htmlFor="sepia" className="text-sm">Sepia</label>
              </div>
            </div>
            
            <button
              onClick={() => setFilters({ brightness: 0, contrast: 0, saturation: 0, grayscale: false, sepia: false, blur: 0 })}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 py-1 px-3 rounded text-sm"
            >
              Reset Filters
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Animation</h3>
          <div className="space-y-3">
            <select
              value={animationType}
              onChange={(e) => setAnimationType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="tilt">Tilt</option>
              <option value="fade">Fade</option>
              <option value="bounce-custom">Bounce</option>
            </select>
            
            <button
              onClick={() => {
                setPreviewAnimation(true);
                setTimeout(() => setPreviewAnimation(false), 2000);
              }}
              className="w-full bg-purple-500 hover:bg-purple-600 text-white py-2 px-4 rounded-md"
            >
              Preview Animation
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Export</h3>
          <div className="space-y-2">
            <button
              onClick={handleExportPNG}
              disabled={isUploading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white py-2 px-4 rounded-md"
            >
              {isUploading ? 'Saving...' : '🖼️ Save as PNG'}
            </button>
            
            <button
              onClick={handleExportGIF}
              disabled={isUploading || state.isLoading}
              className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white py-2 px-4 rounded-md transition-colors"
            >
              {state.isLoading ? '⏳ Creating GIF...' : '🎆 Save as Animated GIF'}
            </button>
          </div>
        </div>

        <button
          onClick={onBack}
          className="w-full bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-md"
        >
          Back to Camera
        </button>
      </div>
    </div>
  );
};

export default EnhancedEditingComponent;