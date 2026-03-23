# HL Dashboard

A sophisticated Vue 3 dashboard for managing and generating 3D model media with advanced Three.js integration and Appwrite backend.

## 🚀 Features

### Core Functionality
- **3D Model Management**: Upload, view, and manage 3D models
- **Advanced Media Generation**: Generate high-resolution images and 360° videos
- **Multi-Axis Video Recording**: Configurable rotation controls for professional video output
- **Real-time Preview**: Live Three.js rendering with orbit controls
- **User Authentication**: Secure login system with Appwrite
- **Gallery Management**: Organized artifact display with detailed views

### Technical Highlights
- **Vue 3 Composition API**: Modern, reactive component architecture
- **Three.js Integration**: Advanced 3D rendering and media capture
- **Appwrite Backend**: Scalable database and storage solution
- **TypeScript**: Full type safety and better development experience
- **Tailwind CSS**: Responsive, modern UI design
- **Vite**: Lightning-fast development and build tool

### Media Generation Features
- **High-Resolution Capture**: 1920x1080 image generation
- **Custom Video Recording**: 5-30 second configurable duration
- **Multi-Axis Rotation**: X, Y, Z axis rotation with speed controls
- **Real-time Progress**: Visual feedback during capture operations
- **Error Recovery**: Automatic retry mechanisms and user-friendly error handling

## 🛠 Tech Stack

- **Frontend**: Vue 3, TypeScript, Tailwind CSS
- **3D Rendering**: Three.js, GLTFLoader, OrbitControls
- **Backend**: Appwrite (Database, Storage, Authentication)
- **Build Tool**: Vite
- **Code Quality**: ESLint, Prettier

## 📦 Project Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Appwrite account (for backend services)

### Installation

```sh
# Clone the repository
git clone <repository-url>
cd hl-dashboard

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your Appwrite credentials
```

### Environment Variables

Create a `.env` file with the following variables:

```env
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your-project-id
VITE_APPWRITE_DATABASE_ID=your-database-id
VITE_APPWRITE_ARTIFACTS_COLLECTION_ID=your-collection-id
VITE_APPWRITE_BUCKET_ID=your-storage-bucket-id
```

## 🚀 Development

### Start Development Server

```sh
npm run dev
```

The application will be available at `http://localhost:5173`

### Type Checking

```sh
npm run type-check
```

### Build for Production

```sh
npm run build
```

### Lint Code

```sh
npm run lint
```

## 📁 Project Structure

```
src/
├── components/
│   ├── MediaGenerator.vue     # 3D media generation interface
│   ├── HelloWorld.vue         # Example component
│   ├── TheWelcome.vue         # Welcome component
│   └── WelcomeItem.vue        # Welcome item component
├── composables/
│   └── useThreeScene.ts       # Three.js scene management
├── layouts/
│   └── AppLayout.vue          # Main application layout
├── stores/
│   ├── artifacts.ts           # Artifact state management
│   └── auth.ts                # Authentication state
├── views/
│   ├── AboutView.vue          # About page
│   ├── DashboardView.vue      # User dashboard
│   ├── GalleryView.vue        # Artifact gallery
│   ├── HomeView.vue           # Home page
│   ├── LoginView.vue          # Login page
│   └── UploadView.vue         # Model upload interface
├── lib/
│   └── appwriteStorage.ts     # Appwrite storage utilities
└── assets/                    # Static assets
```

## 🎯 Key Components

### MediaGenerator Component
The heart of the application - handles 3D model rendering and media generation:

- **Real-time 3D Preview**: Interactive Three.js scene with orbit controls
- **Image Capture**: High-resolution screenshot generation
- **Video Recording**: Multi-axis rotation with configurable parameters
- **Progress Tracking**: Real-time feedback during operations
- **Error Handling**: Comprehensive error recovery and user feedback

### Gallery Management
- **Artifact Display**: Grid layout with thumbnail previews
- **Status Tracking**: Visual indicators for processing states
- **Bulk Operations**: Efficient management of multiple artifacts
- **Detailed Views**: Comprehensive artifact information modal

## 🔧 Configuration

### Video Recording Settings

The MediaGenerator component supports extensive video recording customization:

- **Duration**: 5-30 seconds configurable
- **Rotation Axes**: Independent X, Y, Z axis controls
- **Speed Control**: 0.1x to 2x rotation speed per axis
- **Resolution**: 1920x1080 high-quality output

### Three.js Scene Configuration

- **Lighting**: Professional PBR lighting setup
- **Camera**: Optimized positioning and framing
- **Controls**: Smooth orbit controls with damping
- **Performance**: Optimized rendering pipeline

## 🚨 Error Handling

The application includes comprehensive error handling:

- **Network Errors**: Automatic retry with exponential backoff
- **File Upload Errors**: User-friendly error messages and recovery options
- **3D Loading Errors**: Graceful fallbacks and retry mechanisms
- **User Input Validation**: Real-time validation feedback

## 🔒 Security

- **Authentication**: Secure Appwrite-based user authentication
- **File Upload**: Validated file types and size limits
- **Data Validation**: Type-safe data handling with TypeScript
- **Environment Variables**: Sensitive configuration protection

## 📱 Responsive Design

- **Mobile Optimized**: Touch-friendly interface
- **Adaptive Layout**: Flexible grid system
- **Progressive Enhancement**: Core functionality on all devices
- **Performance Optimized**: Efficient asset loading

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the existing [Issues](../../issues)
2. Create a new issue with detailed information
3. Include error messages, screenshots, and reproduction steps

## 🔄 Updates

The project is actively maintained with regular updates:

- **Feature Additions**: New media generation capabilities
- **Performance Improvements**: Optimized rendering and loading
- **Bug Fixes**: Prompt resolution of reported issues
- **Documentation**: Updated guides and examples

---

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).
