/**
 * @file useFileUpload.ts
 * @description Composable for handling file uploads and management
 * @version 1.0.0
 */

import type { UploadedFile } from "~/types";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Composable for managing file upload operations
 * Handles file selection, validation, and state management
 *
 * @returns {Object} File upload utilities and state
 */
export const useFileUpload = () => {
  const uploadedFiles = ref<UploadedFile[]>([]);
  const fileInput = ref<HTMLInputElement>();
  const errorMessage = ref("");

  /**
   * Handles file input change event
   * Validates and processes uploaded files
   *
   * @param {Event} event - File input change event
   * @returns {void}
   */
  const handleFileUpload = (event: Event): void => {
    const target = event.target as HTMLInputElement;
    const files = target.files;

    if (!files) return;

    Array.from(files).forEach((file) => {
      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        errorMessage.value = `File ${file.name} is too large (max 10MB)`;
        return;
      }

      // Read file content
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          uploadedFiles.value.push({
            name: file.name,
            type: file.type,
            size: file.size,
            data: e.target.result,
          });
        }
      };
      reader.onerror = () => {
        errorMessage.value = `Failed to read file ${file.name}`;
      };
      reader.readAsDataURL(file);
    });

    // Clear the input
    target.value = "";
  };

  /**
   * Removes a file from the uploaded files list
   *
   * @param {number} index - Index of file to remove
   * @returns {void}
   */
  const removeFile = (index: number): void => {
    uploadedFiles.value.splice(index, 1);
  };

  /**
   * Clears all uploaded files
   *
   * @returns {void}
   */
  const clearFiles = (): void => {
    uploadedFiles.value = [];
  };

  return {
    uploadedFiles: readonly(uploadedFiles),
    fileInput,
    errorMessage: readonly(errorMessage),
    handleFileUpload,
    removeFile,
    clearFiles,
  };
};
