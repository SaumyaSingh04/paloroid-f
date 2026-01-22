import React, { useState } from 'react';
import { PolaroidProvider } from './context/PolaroidContext';
import { NotificationProvider } from './components/NotificationProvider';
import CameraPage from './components/CameraPage';
import EditingComponent from './components/EditingComponent';
import PolaroidGallery from './components/PolaroidGallery';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('camera');
  const [capturedImage, setCapturedImage] = useState(null);

  const handleCapture = (imageData) => {
    setCapturedImage(imageData);
    setCurrentView('editing');
  };

  const handleBack = () => {
    setCurrentView('camera');
    setCapturedImage(null);
  };

  const handleSave = () => {
    setCurrentView('gallery'); // Show gallery after saving
    setCapturedImage(null);
  };

  return (
    <PolaroidProvider>
      <NotificationProvider>
        <div className="h-screen bg-gradient-to-br from-pink-200 via-purple-100 to-rose-200 flex flex-col">
          <nav className="bg-gradient-to-r from-pink-300 to-purple-300 shadow-lg p-4 flex-shrink-0">
            <div className="flex justify-between items-center max-w-6xl mx-auto">
              <h1 className="text-3xl font-bold text-white drop-shadow-lg">✨ Polaroid Generator ✨</h1>
              <div className="flex gap-4">
                <button 
                  onClick={() => setCurrentView('camera')}
                  className={`px-6 py-3 rounded-full font-semibold transition-all transform hover:scale-105 ${
                    currentView === 'camera' 
                      ? 'bg-white text-pink-500 shadow-lg' 
                      : 'bg-pink-400 text-white hover:bg-pink-500'
                  }`}
                >
                  📸 Camera
                </button>
                <button 
                  onClick={() => setCurrentView('gallery')}
                  className={`px-6 py-3 rounded-full font-semibold transition-all transform hover:scale-105 ${
                    currentView === 'gallery' 
                      ? 'bg-white text-purple-500 shadow-lg' 
                      : 'bg-purple-400 text-white hover:bg-purple-500'
                  }`}
                >
                  🖼️ Gallery
                </button>
              </div>
            </div>
          </nav>
          <main className="flex-1 overflow-hidden px-4 py-6">
            {currentView === 'camera' && <CameraPage onCapture={handleCapture} />}
            {currentView === 'editing' && capturedImage && (
              <EditingComponent 
                capturedImage={capturedImage}
                onBack={handleBack}
                onSave={handleSave}
              />
            )}
            {currentView === 'gallery' && <PolaroidGallery />}
          </main>
        </div>
      </NotificationProvider>
    </PolaroidProvider>
  );
}

export default App;
