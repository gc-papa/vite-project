<!--
  @file ChatWelcome.vue
  @description Welcome message component displayed when no conversation has started
  @version 1.0.0
-->

<template>
  <div v-if="!hasMessage" class="flex justify-center items-center min-h-[320px]">
    <div class="text-center space-y-6">
      <div class="relative">
        <div class="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur-3xl opacity-20"></div>
        <UIcon name="i-heroicons-chat-bubble-left-right" class="relative w-20 h-20 text-blue-400 mx-auto" />
      </div>
      <div class="space-y-2">
        <p class="text-xl font-semibold text-white">Start a conversation</p>
        <p class="text-sm text-gray-400">
          Upload files, record audio, or type your message to get started
        </p>
      </div>
      <div class="grid grid-cols-3 gap-4 mt-8 text-xs text-gray-400">
        <div class="flex flex-col items-center space-y-2">
          <UIcon name="i-heroicons-document-text" class="w-6 h-6 text-purple-400" />
          <span>Documents</span>
        </div>
        <div class="flex flex-col items-center space-y-2">
          <UIcon name="i-heroicons-photo" class="w-6 h-6 text-green-400" />
          <span>Images</span>
        </div>
        <div class="flex flex-col items-center space-y-2">
          <UIcon name="i-heroicons-speaker-wave" class="w-6 h-6 text-orange-400" />
          <span>Audio</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * ChatWelcome Component
 * Displays welcome message and available features when no conversation is active
 * 
 * @prop {boolean} hasMessage - Whether a message/response exists
 */

interface Props {
  /**
   * Indicates if there is an active conversation
   * @type {boolean}
   */
  hasMessage: boolean
}

defineProps<Props>()
</script>

<style scoped>
/* Component styles are handled by Tailwind CSS classes */
</style>
