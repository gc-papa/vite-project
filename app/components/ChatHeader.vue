<!--
  @file ChatHeader.vue
  @description Header component displaying application title and branding
  @version 1.0.0
-->

<template>
  <div class="border-b border-gray-700 bg-slate-800/50 backdrop-blur-sm">
    <div class="max-w-4xl mx-auto px-4 py-6">
      <div class="flex items-center justify-center space-x-3">
        <UIcon name="i-heroicons-chat-bubble-left-right" class="w-8 h-8 text-blue-400" />
        <h1 class="text-2xl font-semibold text-white">Azure OpenAI Chat</h1>
      </div>
      <p class="text-center text-sm text-gray-400 mt-2">
        Multi-modal AI chat with document analysis, audio transcription, and image recognition
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * ChatHeader Component
 * Displays the application header with title and description
 */
</script>

<style scoped>
/* Component styles are handled by Tailwind CSS classes */
</style>
