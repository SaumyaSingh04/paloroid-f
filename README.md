# 📸 Polaroid Generator Frontend

A modern, responsive web application for creating and editing Polaroid-style photos with AR camera integration, built with React + Vite + Tailwind CSS.

## ✨ Features

### 🎥 AR Camera Page
- **Live Webcam Feed**: Access user's camera with real-time preview
- **Frame Overlays**: 8+ selectable Polaroid frames with live preview
- **Camera Controls**: Switch between front/back cameras, toggle frame preview
- **Capture Effects**: Flash animation, shutter sound, viewfinder grid
- **Responsive Design**: Works on desktop and mobile devices

### 🎨 Advanced Editing (Konva.js)
- **Interactive Editing**: Drag, rotate, scale images within frames
- **Real-time Filters**: Brightness, contrast, blur, grayscale, sepia
- **Text Captions**: Editable text with handwriting font
- **Animation Preview**: Tilt, fade, bounce animations
- **Export Options**: PNG and animated GIF export

### 🎬 Animation & GIF Export
- **Multiple Animation Types**: Tilt, fade, bounce effects
- **GIF Generation**: Using gif.js with optimized compression
- **Preview System**: Real-time animation preview
- **Custom Duration**: Configurable animation timing

### 🖼️ Collage Creator
- **Drag & Drop**: React DnD for intuitive collage creation
- **Multi-Polaroid**: Combine multiple photos in one collage
- **Export Options**: PNG export and cloud save
- **Responsive Canvas**: Adaptive layout for different screen sizes

### ☁️ Cloudinary Integration
- **Automatic Upload**: Direct upload to Cloudinary
- **Image Optimization**: Automatic compression and resizing
- **URL Generation**: Secure image URLs for sharing
- **Error Handling**: Robust upload error management

### 🔌 API Integration
- **Full CRUD**: Create, read, update, delete Polaroids
- **Gallery Management**: View and organize saved photos
- **Metadata Storage**: Frame type, captions, filters, timestamps
- **Error Handling**: Comprehensive error states and loading indicators

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Backend API running (see ../Backend/README.md)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API URL and Cloudinary credentials

# Start development server
npm run dev
```

### Environment Variables

```env
VITE_API_URL=http://localhost:5000/api
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

## 📁 Project Structure

```
src/
├── components/           # React components
│   ├── CameraPage.jsx           # AR camera with frame overlay
│   ├── EnhancedEditingComponent.jsx  # Konva.js editor
│   ├── EnhancedCollageComponent.jsx  # Drag & drop collage
│   ├── PolaroidGallery.jsx      # Gallery with modal view
│   ├── Navigation.jsx           # App navigation
│   ├── ErrorBoundary.jsx        # Error handling
│   ├── LoadingSpinner.jsx       # Loading states
│   └── NotificationProvider.jsx # Toast notifications
├── context/              # React Context
│   └── PolaroidContext.jsx     # Global state management
├── hooks/                # Custom hooks
│   ├── useCamera.js            # Camera access & controls
│   ├── useCloudinary.js        # Upload functionality
│   └── usePerformance.js       # Performance monitoring
├── services/             # API services
│   └── api.js                  # Axios API client
├── utils/                # Utility functions
│   ├── gifExport.js           # GIF generation
│   └── imageUtils.js          # Image processing
├── assets/               # Static assets
│   └── frames/               # Frame data & overlays
└── styles/               # CSS files
    └── index.css             # Tailwind + custom styles
```

## 🎯 Key Components

### CameraPage
- Webcam access with getUserMedia API
- Real-time frame overlay preview
- Camera switching (front/back)
- Photo capture with flash effect
- Frame selection interface

### EnhancedEditingComponent
- Konva.js canvas for interactive editing
- Drag, rotate, scale transformations
- Real-time filter application
- Text caption editing
- Animation preview and GIF export

### EnhancedCollageComponent
- React DnD for drag & drop functionality
- Multi-photo collage creation
- Export to PNG and cloud save
- Responsive collage canvas

### PolaroidGallery
- Grid layout with responsive design
- Modal view for detailed photo inspection
- Delete and download functionality
- Filter by frame type and date

## 🎨 Styling & Animations

### Tailwind CSS
- Utility-first CSS framework
- Custom color palette for Polaroid aesthetic
- Responsive design breakpoints
- Dark mode support (optional)

### Custom Animations
```css
/* Polaroid-specific animations */
.animate-tilt          # Subtle rotation effect
.animate-fade          # Opacity and scale transition
.animate-bounce-custom # Polaroid drop effect
.animate-flash         # Camera flash effect
.animate-polaroid-drop # Collage drop animation
```

### Frame Styles
- 8+ predefined frame styles
- CSS-based frame rendering
- SVG overlay support
- Responsive frame scaling

## 📱 Responsive Design

### Breakpoints
- **Mobile**: 320px - 768px
- **Tablet**: 768px - 1024px  
- **Desktop**: 1024px+

### Mobile Optimizations
- Touch-friendly interface
- Optimized camera controls
- Reduced animation complexity
- Compressed image uploads

## 🔧 Performance Optimizations

### Image Processing
- Client-side image compression
- Automatic resizing for uploads
- Progressive loading for gallery
- Lazy loading for large collections

### Bundle Optimization
- Code splitting with React.lazy
- Tree shaking for unused code
- Optimized Konva.js imports
- Compressed assets

### Device Detection
- Hardware capability detection
- Adaptive quality settings
- Reduced effects for slow devices
- Memory usage monitoring

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# E2E tests with Cypress
npm run test:e2e
```

## 📦 Build & Deploy

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Deploy to Vercel/Netlify
npm run deploy
```

## 🔍 Browser Support

- **Chrome**: 90+
- **Firefox**: 88+
- **Safari**: 14+
- **Edge**: 90+

### Required APIs
- getUserMedia (camera access)
- Canvas API (image processing)
- File API (image uploads)
- WebGL (Konva.js rendering)

## 🐛 Troubleshooting

### Common Issues

**Camera not working:**
- Check browser permissions
- Ensure HTTPS in production
- Verify camera hardware

**Upload failures:**
- Check Cloudinary credentials
- Verify network connection
- Check file size limits

**Performance issues:**
- Enable hardware acceleration
- Reduce image quality settings
- Clear browser cache

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Konva.js** - 2D canvas library
- **gif.js** - GIF generation
- **React DnD** - Drag and drop
- **Tailwind CSS** - Utility-first CSS
- **Cloudinary** - Image management# paloroid-f
