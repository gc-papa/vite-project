<!--
  @file index.vue (Refactored)
  @description Main page component for the Azure OpenAI Chat application
  @version 2.0.0
  @description Refactored for Nuxt 4 with component architecture
  
  Architecture:
  - Separates concerns into logical composables
  - Uses component-based UI structure
  - Implements TypeScript interfaces for type safety
  - Follows Nuxt 4 and professional standards
-->

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-gray-900 flex flex-col overflow-hidden">
    <!-- Header -->
    <ChatHeader />

    <!-- Messages Area -->
    <div class="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
      <div class="max-w-4xl mx-auto px-4 py-6">
        <!-- Welcome Screen -->
        <ChatWelcome :has-message="!!answer || !!errorMessage" />

        <!-- Conversation Messages -->
        <ChatMessages
          :user-message="submittedInput"
          :answer="answer"
          :is-loading="loading"
          :processing-status="processingStatus"
        />
      </div>
    </div>

    <!-- Alert/Error Display -->
    <div class="px-4 max-w-4xl mx-auto w-full">
      <ChatAlert :message="errorMessage" @dismiss="errorMessage = ''" />
    </div>

    <!-- Input Area -->
    <ChatInput
      v-model="userInput"
      :uploaded-files="uploadedFiles"
      :is-loading="loading"
      :is-recording="isRecording"
      :can-submit="canSubmit"
      :has-files="hasFiles"
      @submit="handleSubmit"
      @remove-file="removeFile"
      @file-upload="handleFileUpload"
      @start-recording="handleStartRecording"
      @stop-recording="handleStopRecording"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * Main Chat Page Component
 * 
 * Orchestrates all chat functionality including:
 * - Message sending and receiving
 * - File upload and processing
 * - Audio recording and transcription
 * - State management through composables
 * 
 * Composables Used:
 * - useChat: Chat state and Azure OpenAI integration
 * - useFileUpload: File upload management
 * - useFileProcessing: File content extraction
 * - useAudioRecording: Audio recording functionality
 */

import type { UploadedFile } from '~/types'
import ChatHeader from '~/components/ChatHeader.vue'
import ChatWelcome from '~/components/ChatWelcome.vue'
import ChatMessages from '~/components/ChatMessages.vue'
import ChatInput from '~/components/ChatInput.vue'
import ChatAlert from '~/components/ChatAlert.vue'

// Import composables
const { userInput, submittedInput, answer, loading, errorMessage, canSubmit, sendMessage, resetChat } = useChat()
const { uploadedFiles, fileInput, handleFileUpload: handleUpload, removeFile, clearFiles } = useFileUpload()
const {
  getFileIcon,
  processFiles,
  processingStatus: processingStatusRef,
  isProcessingFiles
} = useFileProcessing()
const { isRecording, startRecording, stopRecording } = useAudioRecording((audioFile: UploadedFile) => {
  uploadedFiles.value.push(audioFile)
})

// Readonly processing status
const processingStatus = computed(() => processingStatusRef.value)

/**
 * Computed property to determine if user has files uploaded
 */
const hasFiles = computed(() => uploadedFiles.value.length > 0)

/**
 * Handles file upload events
 * Validates and adds files to upload queue
 */
const handleFileUpload = (event: Event): void => {
  try {
    handleUpload(event)
  } catch (error) {
    errorMessage.value = `File upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    console.error('File upload error:', error)
  }
}

/**
 * Handles audio recording start
 * Requests microphone permission and begins recording
 */
const handleStartRecording = async (): Promise<void> => {
  try {
    await startRecording()
  } catch (error) {
    errorMessage.value = `Recording failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    console.error('Recording error:', error)
  }
}

/**
 * Handles audio recording stop
 * Finalizes recording and creates audio file
 */
const handleStopRecording = (): void => {
  try {
    stopRecording()
  } catch (error) {
    errorMessage.value = `Stop recording failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    console.error('Stop recording error:', error)
  }
}

/**
 * Handles form submission
 * Processes files and sends message to Azure OpenAI
 */
const handleSubmit = async (): Promise<void> => {
  try {
    if (!canSubmit.value && !hasFiles.value) {
      return
    }

    // Process uploaded files
    let fileContent = ''
    if (hasFiles.value) {
      fileContent = await processFiles(uploadedFiles.value)
      clearFiles()
    }

    // Send message to AI
    await sendMessage(userInput.value, fileContent)
  } catch (error) {
    errorMessage.value = `Message submission failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    console.error('Submit error:', error)
  }
}

/**
 * Lifecycle: Component mounted
 * Initialize any necessary setup
 */
onMounted(() => {
  console.log('Chat application loaded')
})

/**
 * Lifecycle: Component unmounted
 * Cleanup any resources
 */
onUnmounted(() => {
  clearFiles()
  resetChat()
})

// Automatically dismiss error messages after 5 seconds
watch(errorMessage, (newError) => {
  if (newError) {
    const timer = setTimeout(() => {
      errorMessage.value = ''
    }, 5000)

    onUnmounted(() => clearTimeout(timer))
  }
})
</script>

<style scoped>
/* Custom scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgb(55, 65, 81);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgb(75, 85, 99);
}
</style>
