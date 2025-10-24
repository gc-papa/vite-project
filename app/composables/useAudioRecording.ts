/**
 * @file useAudioRecording.ts
 * @description Composable for handling audio recording with Web Audio API
 * @version 1.0.0
 */

import type { UploadedFile } from "~/types";

/**
 * Composable for managing audio recording functionality
 * Handles microphone access, audio capture, and blob creation
 *
 * @param {Function} onAudioRecorded - Callback when recording is complete
 * @returns {Object} Audio recording utilities and state
 */
export const useAudioRecording = (
  onAudioRecorded: (file: UploadedFile) => void
) => {
  const isRecording = ref(false);
  const mediaRecorder = ref<MediaRecorder | null>(null);
  const audioChunks = ref<Blob[]>([]);

  /**
   * Starts audio recording using the device microphone
   * Requests user permission and initializes MediaRecorder
   *
   * @returns {Promise<void>}
   * @throws {Error} If microphone access is denied
   */
  const startRecording = async (): Promise<void> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.value = new MediaRecorder(stream);
      audioChunks.value = [];

      mediaRecorder.value.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.value.push(event.data);
        }
      };

      mediaRecorder.value.onstop = () => {
        const audioBlob = new Blob(audioChunks.value, { type: "audio/wav" });
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            const audioFile: UploadedFile = {
              name: `audio-${Date.now()}.wav`,
              type: "audio/wav",
              size: audioBlob.size,
              data: e.target.result,
            };
            onAudioRecorded(audioFile);
          }
        };
        reader.readAsDataURL(audioBlob);

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.value.start();
      isRecording.value = true;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to access microphone";
      console.error("Error accessing microphone:", errorMessage);
      throw new Error(
        `Microphone access denied: ${errorMessage}. Please check your browser permissions.`
      );
    }
  };

  /**
   * Stops the current audio recording
   * Finalizes the audio blob and triggers the callback
   *
   * @returns {void}
   */
  const stopRecording = (): void => {
    if (mediaRecorder.value && isRecording.value) {
      mediaRecorder.value.stop();
      isRecording.value = false;
    }
  };

  return {
    isRecording: readonly(isRecording),
    startRecording,
    stopRecording,
  };
};
