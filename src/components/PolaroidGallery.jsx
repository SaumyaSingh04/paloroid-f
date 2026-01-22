import React, { useEffect, useState } from 'react';
import { usePolaroid } from '../context/PolaroidContext';
import { polaroidAPI } from '../services/api';
import { frameData } from '../assets/frames/frame-data';

const PolaroidGallery = () => {
  const { state, dispatch } = usePolaroid();
  const [selectedPolaroid, setSelectedPolaroid] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadPolaroids();
  }, []);

  const loadPolaroids = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await polaroidAPI.getAll();
      dispatch({ type: 'SET_SAVED_POLAROIDS', payload: response.data.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load Polaroids' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const deletePolaroid = async (id) => {
    if (!window.confirm('Are you sure you want to delete this Polaroid?')) return;
    
    try {
      await polaroidAPI.delete(id);
      dispatch({ type: 'DELETE_POLAROID', payload: id });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to delete Polaroid' });
    }
  };

  const openModal = (polaroid) => {
    setSelectedPolaroid(polaroid);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedPolaroid(null);
    setIsModalOpen(false);
  };

  if (state.isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-pink-600">🌸 My Polaroids 🌸</h2>
        <span className="text-pink-500 bg-white px-4 py-2 rounded-full shadow-lg">{state.savedPolaroids.length} photos</span>
      </div>

      {state.error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
          {state.error}
        </div>
      )}

      {state.savedPolaroids.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-8xl mb-4">📸</div>
          <h3 className="text-2xl font-semibold mb-2 text-pink-600">No Polaroids yet</h3>
          <p className="text-pink-400">Start by taking your first photo!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 h-full">
          {state.savedPolaroids.map((polaroid) => (
            <div
              key={polaroid._id}
              className={`${frameData[polaroid.frameType]?.style} p-3 cursor-pointer transform transition-all hover:scale-105 hover:shadow-xl bg-white rounded-lg shadow-md`}
              onClick={() => openModal(polaroid)}
            >
              <div className="aspect-square mb-2 overflow-hidden rounded">
                <img
                  src={polaroid.imageUrl}
                  alt={polaroid.caption || 'Polaroid'}
                  className="w-full h-full object-cover"
                />
              </div>
              
              {polaroid.caption && (
                <p className="text-xs text-center font-handwriting truncate text-pink-600">
                  {polaroid.caption}
                </p>
              )}
              
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-pink-400">
                  {new Date(polaroid.createdAt).toLocaleDateString()}
                </span>
                {polaroid.animationType !== 'none' && (
                  <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                    {polaroid.animationType}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && selectedPolaroid && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-full overflow-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">
                  {selectedPolaroid.caption || 'Untitled Polaroid'}
                </h3>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className={`${frameData[selectedPolaroid.frameType]?.style} p-6 mx-auto w-fit mb-4`}>
                <img
                  src={selectedPolaroid.imageUrl}
                  alt={selectedPolaroid.caption || 'Polaroid'}
                  className="w-80 h-80 object-cover rounded"
                />
                {selectedPolaroid.caption && (
                  <p className="text-center mt-3 font-handwriting">
                    {selectedPolaroid.caption}
                  </p>
                )}
              </div>
              
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Frame:</strong> {frameData[selectedPolaroid.frameType]?.name}</p>
                <p><strong>Created:</strong> {new Date(selectedPolaroid.createdAt).toLocaleString()}</p>
                {selectedPolaroid.animationType !== 'none' && (
                  <p><strong>Animation:</strong> {selectedPolaroid.animationType}</p>
                )}
              </div>
              
              <div className="flex gap-2 mt-4">
                <a
                  href={selectedPolaroid.imageUrl}
                  download
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors"
                >
                  Download
                </a>
                <button
                  onClick={() => deletePolaroid(selectedPolaroid._id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PolaroidGallery;