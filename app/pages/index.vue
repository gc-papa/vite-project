<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 to-gray-800 flex flex-col">
    <!-- Header -->
    <div class="border-b border-gray-700 bg-slate-800/50 backdrop-blur-sm">
      <div class="max-w-4xl mx-auto px-4 py-6">
        <h1 class="text-2xl font-semibold text-white text-center">Azure OpenAI Chat</h1>
      </div>
    </div>

    <!-- Chat Messages Area -->
    <div class="flex-1 overflow-y-auto">
      <div class="max-w-4xl mx-auto px-4 py-6">
        <!-- Welcome Message -->
        <div v-if="!answer && !loading" class="flex justify-center items-center h-64">
          <div class="text-center space-y-4">
            <UIcon name="i-heroicons-chat-bubble-left-right" class="w-16 h-16 text-gray-400 mx-auto" />
            <div class="text-gray-400">
              <p class="text-lg font-medium">Start a conversation</p>
              <p class="text-sm">Ask me anything about any topic</p>
            </div>
          </div>
        </div>

        <!-- Conversation -->
        <div v-if="answer || loading" class="space-y-6">
          <!-- User Message -->
          <div class="flex justify-end">
            <div class="max-w-3xl">
              <UCard class="bg-blue-600 text-white">
                <p class="whitespace-pre-wrap">{{ submittedInput }}</p>
              </UCard>
            </div>
          </div>

          <!-- AI Response -->
          <div class="flex justify-start">
            <div class="max-w-3xl w-full">
              <div class="flex items-start space-x-3">
                <UAvatar src="https://avatars.githubusercontent.com/u/139895814?s=200&v=4" alt="AI Assistant" size="sm"
                  class="mt-1" />
                <div class="flex-1">
                  <UCard>
                    <div v-if="loading" class="flex items-center space-x-2">
                      <UIcon name="i-heroicons-arrow-path" class="w-4 h-4 animate-spin" />
                      <span class="text-gray-600">
                        {{ isProcessingFiles ? processingStatus : 'Thinking...' }}
                      </span>
                    </div>
                    <p v-else class="whitespace-pre-wrap">{{ answer }}</p>
                  </UCard>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="mt-4">
          <UAlert color="error" variant="soft" :title="errorMessage" icon="i-heroicons-exclamation-triangle" />
        </div>
      </div>
    </div>

    <!-- Fixed Input Area at Bottom -->
    <div class="border-t border-gray-700 bg-slate-800/50 backdrop-blur-sm">
      <div class="max-w-4xl mx-auto px-4 py-6">
        <!-- File Upload Area -->
        <div v-if="uploadedFiles.length > 0" class="mb-4">
          <div class="flex flex-wrap gap-2">
            <div v-for="(file, index) in uploadedFiles" :key="index"
              class="flex items-center space-x-2 bg-gray-700 rounded-lg px-3 py-2">
              <UIcon :name="getFileIcon(file.type)" class="w-4 h-4 text-blue-400" />
              <span class="text-sm text-gray-200 truncate max-w-32">{{ file.name }}</span>
              <UButton @click="removeFile(index)" icon="i-heroicons-x-mark" size="xs" variant="ghost"
                class="text-gray-400 hover:text-white" />
            </div>
          </div>
        </div>

        <form @submit.prevent="submit" class="space-y-4">
          <div class="flex space-x-2 items-end">
            <!-- File Upload Button -->
            <div class="pb-1">
              <input ref="fileInput" type="file" multiple class="hidden" @change="handleFileUpload"
                accept="image/*,application/pdf,text/*,.doc,.docx" />
              <UButton @click="fileInput?.click()" icon="i-heroicons-paper-clip" variant="outline" size="lg"
                :disabled="loading" class="px-3" />
            </div>

            <!-- Text Input Area -->
            <div class="flex-1 relative">
              <UTextarea v-model="userInput" :disabled="loading || isRecording"
                :placeholder="isRecording ? 'Recording audio...' : 'Type your message here...'" :rows="1" autoresize
                :maxrows="8" class="w-full text-base pr-12" size="lg" @keydown.enter.exact.prevent="submit"
                @keydown.enter.shift.exact="() => { }" />

              <!-- Audio Recording Button (inside textarea) -->
              <div class="absolute right-3 bottom-3">
                <UButton v-if="!userInput.trim() && !isRecording" @click="startRecording" icon="i-heroicons-microphone"
                  variant="ghost" size="sm" :disabled="loading" class="text-gray-400 hover:text-blue-400" />
                <UButton v-else-if="isRecording" @click="stopRecording" icon="i-heroicons-stop" variant="ghost"
                  size="sm" class="text-red-400 hover:text-red-500 animate-pulse" />
              </div>
            </div>

            <!-- Send Button -->
            <div class="pb-1">
              <UButton type="submit" :disabled="loading || (!canSubmit && !hasFiles)" :loading="loading"
                icon="i-heroicons-paper-airplane" size="lg" class="px-4" />
            </div>
          </div>
        </form>
        <p class="text-xs text-gray-400 mt-2 text-center">
          Press Enter to send, Shift + Enter for new line
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

type ChatCompletionMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

type ChatCompletionChoice = {
  index?: number
  message?: ChatCompletionMessage
}

type ChatCompletionResponse = {
  choices?: ChatCompletionChoice[]
}

type UploadedFile = {
  name: string
  type: string
  size: number
  data: string | ArrayBuffer
}

// Chat state
const userInput = ref('')
const submittedInput = ref('')
const answer = ref('')
const loading = ref(false)
const errorMessage = ref('')

// File upload state
const uploadedFiles = ref<UploadedFile[]>([])
const fileInput = ref<HTMLInputElement>()

// Audio recording state
const isRecording = ref(false)
const mediaRecorder = ref<MediaRecorder | null>(null)
const audioChunks = ref<Blob[]>([])

// File processing state
const isProcessingFiles = ref(false)
const processingStatus = ref('')

// Computed properties
const canSubmit = computed(() => Boolean(userInput.value.trim()) && !loading.value)
const hasFiles = computed(() => uploadedFiles.value.length > 0)

// File upload functions
const getFileIcon = (fileType: string): string => {
  if (fileType.startsWith('image/')) return 'i-heroicons-photo'
  if (fileType === 'application/pdf') return 'i-heroicons-document-text'
  if (fileType.startsWith('text/')) return 'i-heroicons-document'
  if (fileType.includes('word')) return 'i-heroicons-document'
  return 'i-heroicons-document'
}

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (!files) return

  Array.from(files).forEach(file => {
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      errorMessage.value = `File ${file.name} is too large (max 10MB)`
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      if (e.target?.result) {
        uploadedFiles.value.push({
          name: file.name,
          type: file.type,
          size: file.size,
          data: e.target.result
        })
      }
    }
    reader.readAsDataURL(file)
  })

  // Clear the input
  target.value = ''
}

const removeFile = (index: number) => {
  uploadedFiles.value.splice(index, 1)
}

// Audio recording functions
const startRecording = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    mediaRecorder.value = new MediaRecorder(stream)
    audioChunks.value = []

    mediaRecorder.value.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunks.value.push(event.data)
      }
    }

    mediaRecorder.value.onstop = () => {
      const audioBlob = new Blob(audioChunks.value, { type: 'audio/wav' })
      const reader = new FileReader()
      reader.onload = (e) => {
        if (e.target?.result) {
          uploadedFiles.value.push({
            name: `audio-${Date.now()}.wav`,
            type: 'audio/wav',
            size: audioBlob.size,
            data: e.target.result
          })
        }
      }
      reader.readAsDataURL(audioBlob)

      // Stop all tracks
      stream.getTracks().forEach(track => track.stop())
    }

    mediaRecorder.value.start()
    isRecording.value = true
  } catch (error) {
    errorMessage.value = 'Failed to access microphone. Please check permissions.'
    console.error('Error accessing microphone:', error)
  }
}

const stopRecording = () => {
  if (mediaRecorder.value && isRecording.value) {
    mediaRecorder.value.stop()
    isRecording.value = false
  }
}

// File processing functions
const processFiles = async (): Promise<string> => {
  if (uploadedFiles.value.length === 0) return ''

  isProcessingFiles.value = true
  let processedContent = ''

  for (let i = 0; i < uploadedFiles.value.length; i++) {
    const file = uploadedFiles.value[i]
    if (!file) continue

    try {
      processingStatus.value = `Processing file ${i + 1}/${uploadedFiles.value.length}: ${file.name}`

      if (file.type.startsWith('image/')) {
        processingStatus.value = `Analyzing image: ${file.name}`
        processedContent += `\n\n[Image: ${file.name}]\n`
        processedContent += await analyzeImage(file.data as string)
      } else if (file.type === 'application/pdf') {
        processingStatus.value = `Extracting text from PDF: ${file.name}`
        processedContent += `\n\n[PDF Document: ${file.name}]\n`
        const extractedText = await extractTextFromPDF(file.data as string)
        console.log('PDF extraction result:', extractedText.length, 'characters')
        processedContent += extractedText
      } else if (file.type.startsWith('text/')) {
        processingStatus.value = `Reading text file: ${file.name}`
        processedContent += `\n\n[Text File: ${file.name}]\n`
        processedContent += await extractTextFromFile(file.data as string)
      } else if (file.type.startsWith('audio/')) {
        processingStatus.value = `Processing audio: ${file.name}`
        processedContent += `\n\n[Audio Recording: ${file.name}]\n`
        processedContent += await transcribeAudio(file.data as string)
      }
    } catch (error) {
      console.error(`Error processing file ${file.name}:`, error)
      processedContent += `\n\n[Error processing ${file.name}: ${error instanceof Error ? error.message : 'Unable to extract content'}]\n`
    }
  }

  isProcessingFiles.value = false
  processingStatus.value = ''
  console.log('Total processed content length:', processedContent.length)

  return processedContent
}

const analyzeImage = async (imageData: string): Promise<string> => {
  try {
    // Create image element to get dimensions and basic info
    const img = new Image()
    img.src = imageData

    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
    })

    const format = imageData.split(';')[0]?.split(':')[1] || 'unknown'
    let description = `Image Details:\n- Dimensions: ${img.width} x ${img.height} pixels\n- Format: ${format}\n`

    // Try OCR text extraction
    try {
      const Tesseract = await import('tesseract.js')

      description += '\nExtracting text with OCR...\n'

      const { data: { text, confidence } } = await Tesseract.recognize(imageData, 'eng', {
        logger: m => {
          if (m.status === 'recognizing text') {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`)
          }
        }
      })

      if (text.trim() && confidence > 30) {
        description += `\nExtracted Text (${Math.round(confidence)}% confidence):\n${text.trim()}\n`
      } else if (text.trim()) {
        description += `\nExtracted Text (Low confidence - ${Math.round(confidence)}%):\n${text.trim()}\n`
      } else {
        description += '\nNo readable text detected in image.\n'
      }

    } catch (ocrError) {
      console.log('OCR not available, trying browser APIs')

      // Fallback to browser's experimental text detection if available
      if ('createImageBitmap' in window && 'TextDetector' in window) {
        try {
          const bitmap = await createImageBitmap(img)
          const textDetector = new (window as any).TextDetector()
          const detectedText = await textDetector.detect(bitmap)

          if (detectedText.length > 0) {
            description += '\nDetected Text (Browser API):\n'
            detectedText.forEach((text: any, index: number) => {
              description += `${index + 1}. ${text.rawValue}\n`
            })
          } else {
            description += '\nNo text detected in image (Browser API).'
          }
        } catch (textError) {
          description += '\nText detection not available in this browser.'
        }
      } else {
        description += '\nNote: Text extraction from images is processing in background.'
      }
    }

    return description

  } catch (error) {
    console.error('Image analysis error:', error)
    return "Error analyzing image. Please ensure the image is valid."
  }
}

const extractTextFromPDF = async (pdfData: string): Promise<string> => {
  try {
    processingStatus.value = 'Loading PDF processor...'

    // Dynamic import to avoid SSR issues
    const pdfjsLib = await import('pdfjs-dist')

    // Use local worker file to avoid CORS issues
    console.log('Configuring PDF.js with local worker file')

    // Use the local worker file we copied to public directory
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/js/pdf.worker.min.mjs'

    console.log('PDF.js configured with local worker:', pdfjsLib.GlobalWorkerOptions.workerSrc)    // Convert data URL to array buffer
    const base64Content = pdfData.split(',')[1]
    if (!base64Content) return "Unable to process PDF file - invalid data format."

    processingStatus.value = 'Converting PDF data...'

    const binaryString = atob(base64Content)
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }

    processingStatus.value = 'Loading PDF document...'

    // Load PDF document
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise
    console.log(`PDF loaded successfully: ${pdf.numPages} pages`)

    let fullText = ''
    let hasSelectableText = false

    // First try to extract selectable text
    processingStatus.value = 'Extracting text from PDF pages...'

    for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 5); pageNum++) {
      processingStatus.value = `Reading page ${pageNum}/${Math.min(pdf.numPages, 5)}...`

      const page = await pdf.getPage(pageNum)
      const textContent = await page.getTextContent()
      const pageText = textContent.items.map((item: any) => item.str).join(' ').trim()

      console.log(`Page ${pageNum} text length:`, pageText.length)

      if (pageText.length > 10) { // If meaningful text found
        hasSelectableText = true
        fullText += `\n--- Page ${pageNum} ---\n${pageText}\n`
      }
    }

    console.log('Total extracted text length:', fullText.length)
    console.log('Has selectable text:', hasSelectableText)

    // If no selectable text found, try OCR
    if (!hasSelectableText || fullText.trim().length < 50) {
      console.log('Starting OCR process...')
      processingStatus.value = 'No selectable text found, starting OCR...'
      const ocrText = await performOCROnPDF(pdf)
      fullText = ocrText
    }

    const result = fullText || "No text content could be extracted from this PDF. It may be empty, corrupted, or contain only non-text elements like images or charts."
    console.log('Final result length:', result.length)

    return result

  } catch (error) {
    console.error('PDF extraction error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return `Error extracting text from PDF: ${errorMessage}. The file may be corrupted, password-protected, or contain only images.`
  }
}

const performOCROnPDF = async (pdf: any): Promise<string> => {
  try {
    const Tesseract = await import('tesseract.js')
    let ocrText = ''

    // Process first 3 pages with OCR
    for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 3); pageNum++) {
      const page = await pdf.getPage(pageNum)

      // Render page as canvas
      const viewport = page.getViewport({ scale: 2.0 }) // Higher resolution for better OCR
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      canvas.height = viewport.height
      canvas.width = viewport.width

      if (context) {
        await page.render({
          canvasContext: context,
          viewport: viewport
        }).promise

        // Convert canvas to image data for OCR
        const imageData = canvas.toDataURL('image/png')

        // Perform OCR
        const { data: { text } } = await Tesseract.recognize(imageData, 'eng', {
          logger: m => {
            if (m.status === 'recognizing text') {
              console.log(`OCR Progress Page ${pageNum}: ${Math.round(m.progress * 100)}%`)
            }
          }
        })

        if (text.trim()) {
          ocrText += `\n--- Page ${pageNum} (OCR) ---\n${text.trim()}\n`
        }
      }
    }

    return ocrText || "OCR could not extract readable text from this PDF."

  } catch (error) {
    console.error('OCR error:', error)
    return "OCR processing failed. This might be a scanned document that requires manual text extraction."
  }
}

const extractTextFromFile = async (fileData: string): Promise<string> => {
  try {
    // Extract text from base64 data URL
    const base64Content = fileData.split(',')[1]
    if (!base64Content) return "Unable to extract content from file."
    const decodedContent = atob(base64Content)
    return decodedContent
  } catch (error) {
    return "Unable to extract text from file."
  }
}

const transcribeAudio = async (audioData: string): Promise<string> => {
  try {
    processingStatus.value = 'Transcribing audio with Azure Whisper...'
    
    // Convert base64 to blob
    const base64Content = audioData.split(',')[1]
    if (!base64Content) return "Unable to process audio file - invalid format."

    const binaryString = atob(base64Content)
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }
    
    const audioBlob = new Blob([bytes], { type: 'audio/wav' })
    const audioSizeKB = Math.round(audioBlob.size / 1024)
    
    console.log('Audio file size:', audioSizeKB, 'KB')

    // Create form data for API
    const formData = new FormData()
    formData.append('file', audioBlob, 'audio.wav')

    // Call Azure Whisper API
    const response = await $fetch<{ text: string }>('/api/transcribe', {
      method: 'POST',
      body: formData
    })

    const transcriptionText = response?.text || 'No transcription available'
    
    let result = `Audio Transcription:\n- Size: ${audioSizeKB} KB\n- Format: WAV\n\n`
    result += `Transcribed Text:\n${transcriptionText}`

    console.log('Transcription completed, length:', transcriptionText.length)
    
    return result

  } catch (error) {
    console.error('Audio transcription error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return `Audio transcription failed: ${errorMessage}. Please check your Azure Whisper configuration.`
  }
}

const submit = async () => {
  if (!canSubmit.value && !hasFiles.value) {
    return
  }

  const inputText = userInput.value.trim()
  submittedInput.value = inputText || (hasFiles.value ? 'Uploaded files' : '')
  userInput.value = ''

  loading.value = true
  errorMessage.value = ''
  answer.value = ''

  try {
    // Process uploaded files
    const fileContent = await processFiles()

    // Combine user input with processed file content
    let fullContent = inputText
    if (fileContent) {
      fullContent = inputText
        ? `${inputText}\n\n--- Attached Files ---${fileContent}`
        : `Please analyze these files:${fileContent}`
    }

    const response = await $fetch<ChatCompletionResponse>('/api/chat', {
      method: 'POST',
      body: {
        messages: [
          {
            role: 'user',
            content: fullContent
          }
        ]
      }
    })

    const content = response?.choices?.[0]?.message?.content?.trim()

    if (!content) {
      errorMessage.value = 'Azure OpenAI returned an empty response.'
      return
    }

    answer.value = content

    // Clear uploaded files after successful submission
    uploadedFiles.value = []

  } catch (error) {
    const fallbackMessage = error instanceof Error ? error.message : 'Unknown error'
    errorMessage.value = `Request failed: ${fallbackMessage}`
  } finally {
    loading.value = false
  }
}
</script>
