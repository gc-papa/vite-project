<!--
  @file FileUploadPreview.vue
  @description Component for displaying uploaded files with remove functionality
  @version 1.0.0
-->

<template>
  <div v-if="files.length > 0" class="mb-4 animate-in fade-in slide-in-from-bottom-2">
    <div class="flex flex-wrap gap-2">
      <transition-group name="list">
        <div
          v-for="(file, index) in files"
          :key="`${file.name}-${index}`"
          class="group flex items-center space-x-2 bg-gradient-to-r from-gray-700 to-gray-600 rounded-lg px-3 py-2 hover:from-gray-600 hover:to-gray-500 transition-all"
        >
          <!-- File Icon -->
          <UIcon :name="getFileIcon(file.type)" class="w-4 h-4 text-blue-400 flex-shrink-0" />

          <!-- File Name -->
          <span class="text-sm text-gray-200 truncate max-w-32" :title="file.name">
            {{ file.name }}
          </span>

          <!-- File Size -->
          <span class="text-xs text-gray-400 flex-shrink-0">
            {{ formatFileSize(file.size) }}
          </span>

          <!-- Remove Button -->
          <UButton
            @click="$emit('removeFile', index)"
            icon="i-heroicons-x-mark"
            size="xs"
            variant="ghost"
            class="text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
            title="Remove file"
          />
        </div>
      </transition-group>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * FileUploadPreview Component
 * Displays uploaded files with size and removal capability
 * 
 * Emits:
 * - removeFile: When user removes a file
 */

import type { UploadedFile } from '~/types'

interface Props {
  /**
   * Array of uploaded files to display
   * @type {UploadedFile[]}
   */
  files: UploadedFile[]
}

interface Emits {
  /**
   * Emitted when a file is removed
   * @param {number} index - Index of file to remove
   */
  removeFile: [index: number]
}

defineProps<Props>()
defineEmits<Emits>()

/**
 * Maps MIME type to appropriate icon
 * @param {string} fileType - MIME type
 * @returns {string} Icon name
 */
const getFileIcon = (fileType: string): string => {
  if (fileType.startsWith('image/')) return 'i-heroicons-photo'
  if (fileType === 'application/pdf') return 'i-heroicons-document-text'
  if (fileType.startsWith('text/')) return 'i-heroicons-document'
  if (fileType.includes('word')) return 'i-heroicons-document'
  if (fileType.startsWith('audio/')) return 'i-heroicons-speaker-wave'
  return 'i-heroicons-document'
}

/**
 * Formats file size in human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size
 */
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}
</script>

<style scoped>
/* Transition animations */
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}

.list-move {
  transition: transform 0.3s ease;
}
</style>
