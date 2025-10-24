/**
 * @file types.ts
 * @description Centralized TypeScript interfaces and types for the chat application
 * @version 1.0.0
 */

/**
 * Azure OpenAI Chat Message Type
 * @interface ChatMessage
 */
export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/**
 * Azure OpenAI Chat Completion Response
 * @interface ChatCompletionResponse
 */
export interface ChatCompletionResponse {
  choices?: ChatCompletionChoice[];
}

/**
 * Chat Completion Choice from Azure OpenAI
 * @interface ChatCompletionChoice
 */
export interface ChatCompletionChoice {
  index?: number;
  message?: ChatMessage;
}

/**
 * Uploaded File Metadata
 * @interface UploadedFile
 * @property {string} name - Original filename
 * @property {string} type - MIME type
 * @property {number} size - File size in bytes
 * @property {string | ArrayBuffer} data - Base64 encoded file content
 */
export interface UploadedFile {
  name: string;
  type: string;
  size: number;
  data: string | ArrayBuffer;
}

/**
 * Whisper Transcription Response
 * @interface TranscriptionResponse
 * @property {string} text - Transcribed text
 */
export interface TranscriptionResponse {
  text: string;
}

/**
 * Chat State
 * @interface ChatState
 * @property {string} userInput - Current user input text
 * @property {string} submittedInput - Last submitted user input
 * @property {string} answer - AI response text
 * @property {boolean} loading - Loading state indicator
 * @property {string} errorMessage - Error message if any
 */
export interface ChatState {
  userInput: string;
  submittedInput: string;
  answer: string;
  loading: boolean;
  errorMessage: string;
}

/**
 * File Processing State
 * @interface FileProcessingState
 * @property {UploadedFile[]} uploadedFiles - Array of uploaded files
 * @property {boolean} isProcessingFiles - File processing state
 * @property {string} processingStatus - Current processing status message
 */
export interface FileProcessingState {
  uploadedFiles: UploadedFile[];
  isProcessingFiles: boolean;
  processingStatus: string;
}

/**
 * Audio Recording State
 * @interface AudioRecordingState
 * @property {boolean} isRecording - Recording state indicator
 * @property {MediaRecorder | null} mediaRecorder - MediaRecorder instance
 * @property {Blob[]} audioChunks - Array of recorded audio chunks
 */
export interface AudioRecordingState {
  isRecording: boolean;
  mediaRecorder: MediaRecorder | null;
  audioChunks: Blob[];
}
