<!--
  @file ChatMessages.vue
  @description Component for displaying user and AI messages in conversation format
  @version 1.0.0
-->

<template>
  <div v-if="userMessage || isLoading || answer" class="space-y-6">
    <!-- User Message -->
    <div class="flex justify-end">
      <div class="max-w-3xl w-full">
        <UCard class="bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg hover:shadow-xl transition-shadow">
          <p class="whitespace-pre-wrap text-sm leading-relaxed">{{ userMessage }}</p>
        </UCard>
      </div>
    </div>

    <!-- AI Response -->
    <div class="flex justify-start">
      <div class="max-w-3xl w-full">
        <div class="flex items-start space-x-3">
          <!-- AI Avatar -->
          <UAvatar
            src="https://avatars.githubusercontent.com/u/139895814?s=200&v=4"
            alt="AI Assistant"
            size="sm"
            class="mt-1 ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-900"
          />

          <!-- Response Card -->
          <div class="flex-1">
            <UCard class="bg-gradient-to-br from-gray-700 to-gray-800 shadow-lg hover:shadow-xl transition-shadow">
              <!-- Loading State -->
              <div v-if="isLoading" class="flex items-center space-x-3">
                <div class="flex space-x-1">
                  <span class="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
                  <span class="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></span>
                  <span class="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></span>
                </div>
                <span class="text-sm text-gray-400">{{ processingStatus || 'Thinking...' }}</span>
              </div>

              <!-- Response Text -->
              <p v-else class="whitespace-pre-wrap text-sm text-gray-100 leading-relaxed">{{ answer }}</p>
            </UCard>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * ChatMessages Component
 * Displays user messages and AI responses in a conversation format
 * 
 * @prop {string} userMessage - User message text
 * @prop {string} answer - AI response text
 * @prop {boolean} isLoading - Loading state indicator
 * @prop {string} processingStatus - Current processing status message
 */

interface Props {
  /**
   * User message to display
   * @type {string}
   */
  userMessage: string

  /**
   * AI response to display
   * @type {string}
   */
  answer: string

  /**
   * Whether response is currently loading
   * @type {boolean}
   */
  isLoading: boolean

  /**
   * Current processing status message
   * @type {string}
   */
  processingStatus?: string
}

withDefaults(defineProps<Props>(), {
  processingStatus: ''
})
</script>

<style scoped>
/* Component styles are handled by Tailwind CSS classes */
/* Animations are provided by Tailwind CSS utilities */
</style>
