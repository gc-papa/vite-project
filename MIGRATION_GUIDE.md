<!--
  @file MIGRATION_GUIDE.md
  @description Guide for migrating from legacy monolithic component to refactored Nuxt 4 architecture
-->

# Migration Guide: Monolithic to Component Architecture

This guide explains how to migrate from the original `index.vue` to the refactored `index-refactored.vue` using the new component-based architecture.

## 🎯 What's New

### Before (Monolithic)

```
index.vue (611 lines)
├── All logic in one file
├── Mixed concerns
└── Hard to maintain and reuse
```

### After (Refactored)

```
Composables (Reusable Logic)
├── useChat.ts           (Chat state & API)
├── useFileUpload.ts     (File management)
├── useFileProcessing.ts (File extraction)
└── useAudioRecording.ts (Audio handling)

Components (UI Layer)
├── ChatHeader.vue
├── ChatWelcome.vue
├── ChatMessages.vue
├── ChatInput.vue
├── ChatAlert.vue
└── FileUploadPreview.vue

Types (Type Definitions)
└── types/index.ts
```

## 📋 Step-by-Step Migration

### Step 1: Update imports

Replace monolithic imports with composable imports:

```typescript
// Before
// (All logic was inline in index.vue)

// After
import { useChat } from "~/composables/useChat";
import { useFileUpload } from "~/composables/useFileUpload";
import { useFileProcessing } from "~/composables/useFileProcessing";
import { useAudioRecording } from "~/composables/useAudioRecording";
import type { UploadedFile } from "~/types";
```

### Step 2: Update page routing

The new component is available at the same route:

```bash
# Old structure
/pages/index.vue → http://localhost:3000/

# New structure
/pages/index-refactored.vue → Rename to /pages/index.vue
```

To migrate, rename the file:

```bash
mv app/pages/index.vue app/pages/index-legacy.vue
mv app/pages/index-refactored.vue app/pages/index.vue
```

### Step 3: Update template

Replace inline template logic with component composition:

```vue
<!-- Before: Monolithic template -->
<template>
  <div class="min-h-screen...">
    <!-- All HTML inline -->
    <div v-if="!answer && !loading"><!-- Welcome --></div>
    <!-- etc. -->
  </div>
</template>

<!-- After: Component composition -->
<template>
  <div class="min-h-screen...">
    <ChatHeader />
    <ChatWelcome :has-message="!!answer" />
    <ChatMessages
      :user-message="submittedInput"
      :answer="answer"
      :is-loading="loading"
    />
    <ChatInput v-model="userInput" @submit="handleSubmit" />
    <ChatAlert :message="errorMessage" />
  </div>
</template>
```

### Step 4: Extract composables

Move logic from script setup to composables:

```typescript
// Before: Inline in index.vue
const userInput = ref("");
const answer = ref("");
const submit = async () => {
  /* ... */
};

// After: In useChat.ts
export const useChat = () => {
  const userInput = ref("");
  const answer = ref("");
  const sendMessage = async () => {
    /* ... */
  };
  return { userInput, answer, sendMessage };
};

// Usage in page:
const { userInput, answer, sendMessage } = useChat();
```

## 🔄 API Changes

### Chat Composable

```typescript
// Old
const submit = async () => {};

// New
const { sendMessage, canSubmit } = useChat();

// Call it with:
await sendMessage(inputText, fileContent);
```

### File Upload Composable

```typescript
// Old
const handleFileUpload = (event) => { }
const removeFile = (index) => { }

// New
const { handleFileUpload, removeFile, uploadedFiles } = useFileUpload()

// Use like:
@removeFile="removeFile"
@fileUpload="handleFileUpload"
```

### File Processing Composable

```typescript
// Old
const extractTextFromPDF = async (data) => {};
const analyzeImage = async (data) => {};

// New
const { processFiles, processingStatus } = useFileProcessing();

// Use like:
const content = await processFiles(uploadedFiles.value);
```

### Audio Recording Composable

```typescript
// Old
const startRecording = async () => {};
const stopRecording = () => {};

// New
const { startRecording, stopRecording, isRecording } =
  useAudioRecording(callback);

// Setup:
const { startRecording, stopRecording } = useAudioRecording((audioFile) => {
  uploadedFiles.value.push(audioFile);
});
```

## 🎨 Component Props & Events

### ChatInput Component

```vue
<!-- Before: Complex inline form -->
<form @submit.prevent="submit">
  <input v-model="userInput" />
  <!-- etc. -->
</form>

<!-- After: Clean component -->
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

### ChatMessages Component

```vue
<!-- After: Separated concerns -->
<ChatMessages
  :user-message="submittedInput"
  :answer="answer"
  :is-loading="loading"
  :processing-status="processingStatus"
/>
```

## 📦 New Files Structure

Create these files in order:

1. **types/index.ts** - Type definitions
2. **composables/useChat.ts** - Chat logic
3. **composables/useFileUpload.ts** - File upload logic
4. **composables/useFileProcessing.ts** - File processing logic
5. **composables/useAudioRecording.ts** - Audio recording logic
6. **components/ChatHeader.vue** - Header component
7. **components/ChatWelcome.vue** - Welcome screen
8. **components/ChatMessages.vue** - Message display
9. **components/ChatInput.vue** - Input area
10. **components/ChatAlert.vue** - Alert display
11. **components/FileUploadPreview.vue** - File preview
12. **pages/index.vue** - Main page (renamed from index-refactored.vue)

## ✅ Verification Checklist

After migration, verify:

- [ ] All files created in correct locations
- [ ] Type definitions available (`types/index.ts`)
- [ ] All composables properly exported
- [ ] Components receive correct props
- [ ] Events emit correctly
- [ ] No TypeScript errors
- [ ] Chat functionality works
- [ ] File upload works
- [ ] Audio recording works
- [ ] PDF processing works
- [ ] Image analysis works
- [ ] Error handling works

## 🔍 Testing the Migration

```bash
# 1. Check for TypeScript errors
npm run typecheck

# 2. Run linter
npm run lint

# 3. Build the project
npm run build

# 4. Start dev server
npm run dev

# 5. Test all features in browser
# - Send a message
# - Upload a file
# - Record audio
# - Check for errors
```

## 🆘 Troubleshooting Migration

### Issue: "composable not found"

**Solution**: Ensure composables are in `~/composables/` directory

### Issue: "Component not registered"

**Solution**: Components in `~/components/` are auto-registered in Nuxt 4

### Issue: "Type errors after migration"

**Solution**: Import types from `~/types/index.ts`

### Issue: "Props not working"

**Solution**: Check prop names match exactly (TypeScript strict mode)

## 🚀 Post-Migration Improvements

### Now you can:

1. **Reuse Logic** - Use composables in other components
2. **Better Testing** - Test composables and components separately
3. **Easier Maintenance** - Find code by feature, not by file
4. **Scale Easier** - Add new features without bloating one file
5. **Team Collaboration** - Multiple developers work on different components

## 📚 Learning Resources

- [Nuxt 4 Composables](https://nuxt.com/docs/guide/concepts/composables)
- [Nuxt 4 Auto-Import](https://nuxt.com/docs/guide/concepts/auto-imports)
- [Vue 3 Composition API](https://vuejs.org/guide/extras/composition-api-faq.html)
- [TypeScript in Vue](https://vuejs.org/guide/typescript/overview.html)

## 🎉 Success!

You've successfully migrated to a modern, maintainable, Nuxt 4-ready architecture!

### Next Steps:

1. Use composables as a framework for other applications
2. Add more features using the component pattern
3. Extend composables for specific use cases
4. Create additional pages/features using the same architecture

---

**Migration Completed:** October 24, 2025
**Version:** 2.0.0
