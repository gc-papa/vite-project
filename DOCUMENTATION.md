<!--
  @file README.md
  @description Comprehensive documentation for the Azure OpenAI Chat Application
-->

# Azure OpenAI Chat Application

A professional, production-ready multi-modal chat application built with **Nuxt 4**, featuring intelligent document analysis, audio transcription, image recognition, and seamless Azure OpenAI integration.

## 🎯 Features

### Core Functionality

- **💬 Intelligent Chat Interface**

  - Real-time conversation with Azure OpenAI GPT models
  - Modern, responsive UI inspired by ChatGPT/Claude
  - Beautiful animations and transitions

- **📄 Document Processing**

  - PDF text extraction (native + OCR for scanned documents)
  - Text file reading and analysis
  - Multi-page support with intelligent fallbacks

- **🖼️ Image Analysis**

  - OCR text extraction from images
  - Support for multiple image formats
  - Confidence scoring for extracted text

- **🎙️ Audio Recording & Transcription**

  - Real-time audio recording via microphone
  - Azure Whisper API integration for transcription
  - Support for WAV format

- **📁 File Management**
  - Multi-file upload support
  - File size validation (10MB limit per file)
  - Visual file preview with type indicators

## 🛠️ Technology Stack

### Core Framework

- **Nuxt 4** - Modern Vue 3 meta-framework
- **Vue 3** - Reactive UI framework
- **TypeScript** - Full type safety

### UI & Styling

- **Nuxt UI** - Professional component library
- **Tailwind CSS** - Utility-first CSS framework
- **Heroicons** - Beautiful SVG icons

### File Processing

- **PDF.js** - PDF text extraction
- **Tesseract.js** - OCR capabilities
- **Web Audio API** - Audio recording

### Backend Integration

- **Azure OpenAI API** - Chat completions
- **Azure Whisper API** - Audio transcription
- **Nitro** - Nuxt server engine

## 📁 Project Structure

```
app/
├── components/              # Reusable UI components
│   ├── ChatHeader.vue       # Application header
│   ├── ChatWelcome.vue      # Welcome screen
│   ├── ChatMessages.vue     # Message display
│   ├── ChatInput.vue        # Input area with controls
│   ├── ChatAlert.vue        # Alert/error display
│   └── FileUploadPreview.vue # File preview chips
├── composables/             # Nuxt composables (reusable logic)
│   ├── useChat.ts           # Chat state & API
│   ├── useFileUpload.ts     # File upload handling
│   ├── useFileProcessing.ts # File content extraction
│   └── useAudioRecording.ts # Audio recording logic
├── types/                   # TypeScript interfaces
│   └── index.ts            # Centralized type definitions
├── pages/                   # Page components
│   ├── index.vue           # Original monolithic component (legacy)
│   └── index-refactored.vue # Refactored component (Nuxt 4)
├── assets/                  # Static assets
│   └── main.css            # Global styles
└── app.vue                 # Root component with UApp

server/
├── api/
│   ├── chat.post.ts        # Azure OpenAI chat endpoint
│   └── transcribe.post.ts  # Audio transcription endpoint
└── middleware/             # Server middleware (if needed)

public/
└── js/
    └── pdf.worker.min.mjs  # PDF.js worker file

plugins/
└── pdf-worker.client.ts    # PDF.js client plugin
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- npm or yarn package manager
- Azure OpenAI API keys and endpoints

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Configure Azure credentials in .env
AZURE_OPENAI_API_KEY=your_key
AZURE_OPENAI_ENDPOINT=https://your-resource.cognitiveservices.azure.com
AZURE_OPENAI_DEPLOYMENT=gpt-4.1
AZURE_OPENAI_API_VERSION=2025-01-01-preview
AZURE_OPENAI_WHISPER_DEPLOYMENT=whisper
AZURE_OPENAI_WHISPER_API_VERSION=2024-06-01
```

### Development

```bash
# Start development server
npm run dev

# Open browser to http://localhost:3000
```

### Build for Production

```bash
# Build application
npm run build

# Preview production build
npm run preview
```

## 📚 Architecture & Patterns

### Composable-Based Architecture

The application uses Nuxt composables to separate concerns:

**useChat.ts**

- Manages chat state (input, response, loading)
- Handles Azure OpenAI API communication
- Type-safe message handling

**useFileUpload.ts**

- Manages file upload state
- Validates file size and type
- Handles file removal and clearing

**useFileProcessing.ts**

- Extracts text from PDFs (native + OCR)
- Performs image analysis and OCR
- Transcribes audio via Azure Whisper
- Routes files to appropriate processors

**useAudioRecording.ts**

- Manages audio recording state
- Handles microphone access
- Creates audio blobs

### Component-Based UI

Small, focused components with single responsibility:

- **ChatHeader** - Branding and navigation
- **ChatWelcome** - Empty state messaging
- **ChatMessages** - Message display
- **ChatInput** - Form and controls
- **ChatAlert** - Error/alert display
- **FileUploadPreview** - File chips

### Type Safety

Centralized TypeScript interfaces (`types/index.ts`):

```typescript
interface ChatMessage {
  /* ... */
}
interface ChatCompletionResponse {
  /* ... */
}
interface UploadedFile {
  /* ... */
}
interface ChatState {
  /* ... */
}
interface FileProcessingState {
  /* ... */
}
interface AudioRecordingState {
  /* ... */
}
```

## 🔧 API Integration

### Azure OpenAI Chat

**Endpoint:** `/api/chat`

```typescript
// Request
POST / api / chat;
{
  messages: [{ role: "user", content: "Your message" }];
}

// Response
{
  choices: [
    {
      message: {
        role: "assistant",
        content: "AI response",
      },
    },
  ];
}
```

### Azure Whisper Transcription

**Endpoint:** `/api/transcribe`

```typescript
// Request (Multipart Form Data)
POST /api/transcribe
Content-Type: multipart/form-data
file: <audio_file>

// Response
{
  text: "Transcribed text from audio"
}
```

## 📖 Component Documentation

### ChatInput.vue

```vue
<ChatInput
  v-model="userInput"
  :uploaded-files="uploadedFiles"
  :is-loading="loading"
  :is-recording="isRecording"
  :can-submit="canSubmit"
  :has-files="hasFiles"
  @submit="handleSubmit"
  @removeFile="removeFile"
  @fileUpload="handleFileUpload"
  @startRecording="handleStartRecording"
  @stopRecording="handleStopRecording"
/>
```

**Props:**

- `modelValue` - Current input text (v-model)
- `uploadedFiles` - Array of uploaded files
- `isLoading` - API loading state
- `isRecording` - Audio recording state
- `canSubmit` - Whether message can be submitted
- `hasFiles` - Whether files are uploaded

**Events:**

- `update:modelValue` - Input text change
- `submit` - Form submission
- `removeFile` - File removal
- `fileUpload` - File upload
- `startRecording` - Start audio recording
- `stopRecording` - Stop audio recording

## 🔐 Security Considerations

1. **API Keys**: Store in environment variables, never in code
2. **File Validation**: Validate file types and sizes server-side
3. **Input Sanitization**: Azure API handles sanitization
4. **CORS**: Configure appropriate CORS policies
5. **Rate Limiting**: Implement on production servers

## 🎨 Styling & Customization

### Tailwind Configuration

The application uses Nuxt UI's default Tailwind configuration. Customize in `tailwind.config.ts` if needed.

### Color Scheme

- **Background**: `from-slate-900 to-gray-800`
- **Primary**: `blue-600`
- **Secondary**: `gray-700`
- **Accent**: `cyan-500`

### Dark Mode

Built-in dark mode support through Nuxt UI color mode.

## 📱 Responsive Design

- Mobile-first approach
- Flexbox and grid layouts
- Responsive typography
- Touch-friendly buttons and inputs

## 🧪 Testing

```bash
# Run tests
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

## 📝 Code Style & Standards

- **TypeScript**: Strict mode enabled
- **Prettier**: Code formatting
- **ESLint**: Linting rules
- **Nuxt 4**: Latest standards and best practices

## 🐛 Troubleshooting

### PDF Worker Issues

- Ensure `/public/js/pdf.worker.min.mjs` exists
- Check CORS configuration for development

### Audio Recording Failed

- Check browser permissions for microphone
- Ensure HTTPS in production (required for Web Audio API)

### API Errors

- Verify Azure credentials in `.env`
- Check API quotas and rate limits
- Review Azure portal for service status

## 🚀 Performance Optimization

- **Code Splitting**: Automatic with Nuxt 4
- **Image Optimization**: Lazy loading support
- **Bundle Analysis**: Use `nuxi analyze`
- **Caching**: Browser and server-side caching strategies

## 🤝 Contributing

1. Follow TypeScript strict mode
2. Add JSDoc comments
3. Create focused components
4. Use composables for shared logic
5. Test thoroughly before submitting

## 📄 License

MIT License - See LICENSE file for details

## 📞 Support

For issues or questions:

- Check documentation
- Review code comments
- Check GitHub issues
- Contact development team

---

**Last Updated:** October 24, 2025
**Version:** 2.0.0 (Nuxt 4 Refactored)
**Maintainer:** Development Team
