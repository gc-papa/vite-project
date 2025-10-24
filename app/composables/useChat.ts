/**
 * @file useChat.ts
 * @description Composable for managing chat state and Azure OpenAI integration
 * @version 1.0.0
 */

import type {
  ChatMessage,
  ChatCompletionResponse,
  UploadedFile,
} from "~/types";

/**
 * Composable for managing chat state and Azure OpenAI API communication
 * Handles message sending, response processing, and error management
 *
 * @returns {Object} Chat utilities and state
 */
export const useChat = () => {
  const userInput = ref("");
  const submittedInput = ref("");
  const answer = ref("");
  const loading = ref(false);
  const errorMessage = ref("");

  /**
   * Computes whether a message can be submitted
   * Message must have content and not already be loading
   *
   * @returns {boolean}
   */
  const canSubmit = computed(
    () => Boolean(userInput.value.trim()) && !loading.value
  );

  /**
   * Resets chat state and clears messages
   * Useful for starting a new conversation
   *
   * @returns {void}
   */
  const resetChat = (): void => {
    userInput.value = "";
    submittedInput.value = "";
    answer.value = "";
    errorMessage.value = "";
  };

  /**
   * Sends a message to Azure OpenAI Chat API
   * Combines user input with processed file content
   *
   * @param {string} inputText - User message text
   * @param {string} fileContent - Processed file content (optional)
   * @returns {Promise<void>}
   * @throws {Error} If API request fails
   */
  const sendMessage = async (
    inputText: string,
    fileContent: string = ""
  ): Promise<void> => {
    if (!canSubmit.value && !fileContent) {
      return;
    }

    submittedInput.value = inputText || (fileContent ? "Uploaded files" : "");
    userInput.value = "";

    loading.value = true;
    errorMessage.value = "";
    answer.value = "";

    try {
      // Combine user input with processed file content
      let fullContent = inputText;
      if (fileContent) {
        fullContent = inputText
          ? `${inputText}\n\n--- Attached Files ---${fileContent}`
          : `Please analyze these files:${fileContent}`;
      }

      console.log("Sending message to Azure OpenAI:", {
        contentLength: fullContent.length,
        hasFiles: !!fileContent,
      });

      const response = await $fetch<ChatCompletionResponse>("/api/chat", {
        method: "POST",
        body: {
          messages: [
            {
              role: "user",
              content: fullContent,
            },
          ],
        },
      });

      const content = response?.choices?.[0]?.message?.content?.trim();

      if (!content) {
        errorMessage.value = "Azure OpenAI returned an empty response.";
        return;
      }

      answer.value = content;
      console.log("Response received:", { length: content.length });
    } catch (error) {
      const fallbackMessage =
        error instanceof Error ? error.message : "Unknown error";
      errorMessage.value = `Request failed: ${fallbackMessage}`;
      console.error("Chat API error:", error);
    } finally {
      loading.value = false;
    }
  };

  return {
    userInput,
    submittedInput: readonly(submittedInput),
    answer: readonly(answer),
    loading: readonly(loading),
    errorMessage: readonly(errorMessage),
    canSubmit,
    sendMessage,
    resetChat,
  };
};
