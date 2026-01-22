import React from 'react';

const Navigation = ({ currentView, setCurrentView }) => {
  const navItems = [
    { id: 'camera', label: 'Camera', icon: '📸' },
    { id: 'gallery', label: 'Gallery', icon: '🖼️' },
    { id: 'collage', label: 'Collage', icon: '🎨' },
  ];

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-2">
            <div className="text-2xl">📷</div>
            <h1 className="text-xl font-bold text-gray-800">Polaroid Generator</h1>
          </div>
          
          <div className="flex space-x-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`px-4 py-2 rounded-lg transition-all ${
                  currentView === item.id
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span className="mr-2">{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;