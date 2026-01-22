import React, { useState, useRef, useEffect } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { usePolaroid } from '../context/PolaroidContext';
import { captureElementAsImage, dataURLtoFile, downloadFile } from '../utils/imageUtils';
import { polaroidAPI } from '../services/api';

const ItemType = 'POLAROID';

const DraggablePolaroid = ({ polaroid, index, onMove, onRemove }) => {
  const frames = {
    classic: 'border-white border-4 shadow-lg',
    vintage: 'border-yellow-100 border-4 shadow-xl',
    modern: 'border-gray-200 border-2 shadow-md',
    retro: 'border-pink-200 border-3 shadow-lg'
  };

  const [{ isDragging }, drag] = useDrag({
    type: ItemType,
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  return (
    <div
      ref={drag}
      className={`${frames[polaroid.frame] || frames.classic} bg-white p-2 rounded-lg cursor-move relative group ${
        isDragging ? 'opacity-50' : ''
      }`}
      style={{ width: '150px', height: '180px' }}
    >
      <div className="w-full h-24 bg-gray-200 rounded mb-2 overflow-hidden">
        <img
          src={polaroid.imageUrl}
          alt={polaroid.caption || 'Polaroid'}
          className="w-full h-full object-cover"
        />
      </div>
      {polaroid.caption && (
        <p className="text-xs text-center text-gray-700 truncate">
          {polaroid.caption}
        </p>
      )}
      <button
        onClick={() => onRemove(index)}
        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
      >
        ×
      </button>
    </div>
  );
};

const CollageCanvas = ({ polaroids, onDrop, onMove }) => {
  const [{ isOver }, drop] = useDrop({
    accept: ItemType,
    drop: (item, monitor) => {
      const offset = monitor.getClientOffset();
      const canvasRect = monitor.getDropResult()?.getBoundingClientRect();
      if (canvasRect) {
        const x = offset.x - canvasRect.left;
        const y = offset.y - canvasRect.top;
        onMove(item.index, { x, y });
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  return (
    <div
      ref={drop}
      className={`relative bg-white border-2 border-dashed border-gray-300 rounded-lg min-h-96 ${
        isOver ? 'border-blue-500 bg-blue-50' : ''
      }`}
      style={{ width: '600px', height: '400px' }}
    >
      {polaroids.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-500">
          <div className="text-center">
            <div className="text-4xl mb-2">🎨</div>
            <p>Drag polaroids here to create your collage</p>
          </div>
        </div>
      ) : (
        polaroids.map((polaroid, index) => (
          <div
            key={`${polaroid._id}-${index}`}
            className="absolute"
            style={{
              left: polaroid.position?.x || 50 + (index * 20),
              top: polaroid.position?.y || 50 + (index * 20),
            }}
          >
            <DraggablePolaroid
              polaroid={polaroid}
              index={index}
              onMove={onMove}
              onRemove={() => {}}
            />
          </div>
        ))
      )}
    </div>
  );
};

const CollageComponent = ({ onBack }) => {
  const { state, dispatch } = usePolaroid();
  const [collagePolaroids, setCollagePolaroids] = useState([]);
  const [selectedPolaroids, setSelectedPolaroids] = useState([]);
  const collageRef = useRef(null);

  useEffect(() => {
    loadPolaroids();
  }, []);

  const loadPolaroids = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await polaroidAPI.getAll();
      dispatch({ type: 'SET_SAVED_POLAROIDS', payload: response.data.data || [] });
    } catch (error) {
      console.error('Load error:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load polaroids' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const addToCollage = (polaroid) => {
    if (collagePolaroids.find(p => p._id === polaroid._id)) return;
    
    const newPolaroid = {
      ...polaroid,
      position: { x: 50 + (collagePolaroids.length * 30), y: 50 + (collagePolaroids.length * 30) }
    };
    setCollagePolaroids([...collagePolaroids, newPolaroid]);
  };

  const removeFromCollage = (index) => {
    setCollagePolaroids(collagePolaroids.filter((_, i) => i !== index));
  };

  const movePolaroid = (index, position) => {
    const updated = [...collagePolaroids];
    updated[index] = { ...updated[index], position };
    setCollagePolaroids(updated);
  };

  const exportCollage = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const imageData = await captureElementAsImage(collageRef.current);
      const file = dataURLtoFile(imageData, `collage-${Date.now()}.png`);
      downloadFile(file, file.name);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to export collage' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const saveCollageToCloud = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const imageData = await captureElementAsImage(collageRef.current);
      const file = dataURLtoFile(imageData, `collage-${Date.now()}.png`);
      
      const uploadResponse = await polaroidAPI.uploadImage(file);
      const collageData = {
        imageUrl: uploadResponse.data.url,
        frame: 'collage',
        caption: `Collage of ${collagePolaroids.length} polaroids`,
        isCollage: true,
        polaroidIds: collagePolaroids.map(p => p._id),
        createdAt: new Date().toISOString()
      };
      
      const saveResponse = await polaroidAPI.create(collageData);
      dispatch({ type: 'ADD_POLAROID', payload: saveResponse.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to save collage' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const frames = {
    classic: 'border-white border-4 shadow-lg',
    vintage: 'border-yellow-100 border-4 shadow-xl',
    modern: 'border-gray-200 border-2 shadow-md',
    retro: 'border-pink-200 border-3 shadow-lg'
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={onBack}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
          >
            ← Back to Gallery
          </button>
          <h2 className="text-2xl font-bold text-gray-800">Create Collage</h2>
          <div className="flex gap-2">
            <button
              onClick={exportCollage}
              disabled={collagePolaroids.length === 0 || state.isLoading}
              className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg"
            >
              Export PNG
            </button>
            <button
              onClick={saveCollageToCloud}
              disabled={collagePolaroids.length === 0 || state.isLoading}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg"
            >
              {state.isLoading ? 'Saving...' : 'Save to Cloud'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Polaroid Library */}
          <div className="lg:col-span-1">
            <div className="bg-white p-4 rounded-lg shadow-lg">
              <h3 className="text-lg font-semibold mb-4">Your Polaroids</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {state.savedPolaroids.map((polaroid) => (
                  <div
                    key={polaroid._id}
                    className="cursor-pointer hover:bg-gray-50 p-2 rounded"
                    onClick={() => addToCollage(polaroid)}
                  >
                    <div className={`${frames[polaroid.frame] || frames.classic} bg-white p-2 rounded-lg`}>
                      <div className="w-full h-16 bg-gray-200 rounded mb-1 overflow-hidden">
                        <img
                          src={polaroid.imageUrl}
                          alt={polaroid.caption || 'Polaroid'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {polaroid.caption && (
                        <p className="text-xs text-center text-gray-700 truncate">
                          {polaroid.caption}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Collage Canvas */}
          <div className="lg:col-span-3">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h3 className="text-lg font-semibold mb-4">
                Collage Canvas ({collagePolaroids.length} polaroids)
              </h3>
              <div ref={collageRef} className="flex justify-center">
                <CollageCanvas
                  polaroids={collagePolaroids}
                  onMove={movePolaroid}
                />
              </div>
              
              {collagePolaroids.length > 0 && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold mb-2">Instructions:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Drag polaroids around to arrange them</li>
                    <li>• Click the × button to remove a polaroid</li>
                    <li>• Export as PNG or save to cloud when ready</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {state.error && (
          <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {state.error}
          </div>
        )}
      </div>
    </DndProvider>
  );
};

export default CollageComponent;