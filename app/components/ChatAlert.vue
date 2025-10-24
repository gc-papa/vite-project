<!--
  @file ChatAlert.vue
  @description Component for displaying error messages and alerts
  @version 1.0.0
-->

<template>
  <Transition
    enter-active-class="transition ease-out duration-200"
    enter-from-class="opacity-0 translate-y-1"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition ease-in duration-150"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 translate-y-1"
  >
    <div v-if="message" class="mt-4">
      <UAlert
        :color="color"
        variant="soft"
        :title="message"
        :icon="icon"
        @close="$emit('dismiss')"
        class="shadow-lg"
      >
        <template #close>
          <UButton
            color="gray"
            variant="ghost"
            size="sm"
            icon="i-heroicons-x-mark-20-solid"
            class="-my-1"
            @click="$emit('dismiss')"
          />
        </template>
      </UAlert>
    </div>
  </Transition>
</template>

<script setup lang="ts">
/**
 * ChatAlert Component
 * Displays alerts and error messages with dismiss functionality
 * 
 * Emits:
 * - dismiss: When alert is dismissed
 */

type AlertColor = 'error' | 'warning' | 'success' | 'info'

interface Props {
  /**
   * Alert message text
   * @type {string}
   */
  message?: string

  /**
   * Alert color/severity level
   * @type {AlertColor}
   * @default 'error'
   */
  color?: AlertColor

  /**
   * Icon name to display
   * @type {string}
   * @default 'i-heroicons-exclamation-triangle'
   */
  icon?: string
}

interface Emits {
  /**
   * Emitted when alert is dismissed
   */
  dismiss: []
}

withDefaults(defineProps<Props>(), {
  color: 'error',
  icon: 'i-heroicons-exclamation-triangle'
})

defineEmits<Emits>()
</script>

<style scoped>
/* Component styles are handled by Tailwind CSS and transitions */
</style>
