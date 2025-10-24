<!--
  @file ChatInput.vue
  @description Input area component with file upload, text input, and audio recording
  @version 1.0.0
-->

<template>
  <div class="border-t border-gray-700 bg-slate-800/50 backdrop-blur-sm">
    <div class="max-w-4xl mx-auto px-4 py-6">
      <!-- Uploaded Files Display -->
      <FileUploadPreview :files="uploadedFiles" @remove-file="$emit('removeFile', $event)" />

      <!-- Input Form -->
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div class="flex space-x-2 items-end gap-2">
          <!-- File Upload Button -->
          <div class="pb-1">
            <input
              ref="fileInputRef"
              type="file"
              multiple
              class="hidden"
              accept="image/*,application/pdf,text/*,.doc,.docx"
              @change="handleFileUpload"
            />
            <UButton
              @click="fileInputRef?.click()"
              icon="i-heroicons-paper-clip"
              variant="outline"
              size="lg"
              :disabled="isLoading"
              :ui="{ rounded: 'rounded-lg' }"
              class="hover:bg-gray-700 transition-colors"
              title="Attach files (PDF, Images, Documents)"
            />
          </div>

          <!-- Text Input Area -->
          <div class="flex-1 relative group">
            <UTextarea
              v-model="input"
              :disabled="isLoading || isRecording"
              :placeholder="isRecording ? 'Recording audio...' : 'Type your message here...'"
              :rows="1"
              autoresize
              :maxrows="8"
              class="w-full text-base pr-12"
              size="lg"
              @keydown.enter.exact.prevent="handleSubmit"
              @keydown.enter.shift.exact="() => {}"
            />

            <!-- Audio Recording Button -->
            <div class="absolute right-3 bottom-3 flex items-center space-x-1">
              <!-- Microphone Icon (shows when no text) -->
              <UButton
                v-if="!input.trim() && !isRecording"
                @click="handleStartRecording"
                icon="i-heroicons-microphone"
                variant="ghost"
                size="sm"
                :disabled="isLoading"
                class="text-gray-400 hover:text-blue-400 transition-colors"
                title="Click to start recording"
              />

              <!-- Stop Recording Button (shows during recording) -->
              <UButton
                v-else-if="isRecording"
                @click="handleStopRecording"
                icon="i-heroicons-stop"
                variant="ghost"
                size="sm"
                class="text-red-400 hover:text-red-500 animate-pulse"
                title="Click to stop recording"
              />
            </div>
          </div>

          <!-- Send Button -->
          <div class="pb-1">
            <UButton
              type="submit"
              :disabled="isLoading || (!canSubmit && !hasFiles)"
              :loading="isLoading"
              icon="i-heroicons-paper-airplane"
              size="lg"
              :ui="{ rounded: 'rounded-lg' }"
              class="hover:bg-blue-600 transition-colors"
              title="Send message (Enter)"
            />
          </div>
        </div>
      </form>

      <!-- Keyboard Shortcuts Help -->
      <p class="text-xs text-gray-500 mt-3 text-center">
        💡 Press <kbd class="px-2 py-1 bg-gray-700 rounded text-gray-200">Enter</kbd> to send,
        <kbd class="px-2 py-1 bg-gray-700 rounded text-gray-200">Shift+Enter</kbd> for new line
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * ChatInput Component
 * Handles user input, file uploads, and audio recording
 * 
 * Emits:
 * - submit: When user submits a message
 * - removeFile: When user removes an uploaded file
 * - fileUpload: When files are uploaded
 * - startRecording: When audio recording starts
 * - stopRecording: When audio recording stops
 */

import type { UploadedFile } from '~/types'
import FileUploadPreview from './FileUploadPreview.vue'

interface Props {
  /**
   * Current input text
   * @type {string}
   */
  modelValue: string

  /**
   * Array of uploaded files
   * @type {UploadedFile[]}
   */
  uploadedFiles: UploadedFile[]

  /**
   * Loading state indicator
   * @type {boolean}
   */
  isLoading: boolean

  /**
   * Audio recording state
   * @type {boolean}
   */
  isRecording: boolean

  /**
   * Whether message can be submitted
   * @type {boolean}
   */
  canSubmit: boolean

  /**
   * Whether files are uploaded
   * @type {boolean}
   */
  hasFiles: boolean
}

interface Emits {
  /**
   * Emitted when input text changes
   * @param {string} value - New input value
   */
  'update:modelValue': [value: string]

  /**
   * Emitted when form is submitted
   */
  submit: []

  /**
   * Emitted when a file is removed
   * @param {number} index - Index of file to remove
   */
  removeFile: [index: number]

  /**
   * Emitted when files are uploaded
   * @param {Event} event - File input event
   */
  fileUpload: [event: Event]

  /**
   * Emitted when audio recording starts
   */
  startRecording: []

  /**
   * Emitted when audio recording stops
   */
  stopRecording: []
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const fileInputRef = ref<HTMLInputElement>()

/**
 * Two-way binding for input text
 */
const input = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value)
})

/**
 * Handles form submission
 */
const handleSubmit = (): void => {
  emit('submit')
}

/**
 * Handles file upload event
 */
const handleFileUpload = (event: Event): void => {
  emit('fileUpload', event)
}

/**
 * Handles start recording button click
 */
const handleStartRecording = (): void => {
  emit('startRecording')
}

/**
 * Handles stop recording button click
 */
const handleStopRecording = (): void => {
  emit('stopRecording')
}
</script>

<style scoped>
/* Component styles are handled by Tailwind CSS classes */
kbd {
  font-family: monospace;
  font-size: 0.75rem;
}
</style>
