import { createError, defineEventHandler, readMultipartFormData } from "h3";

export default defineEventHandler(async (event) => {
  const { azureWhisper } = useRuntimeConfig();

  if (
    !azureWhisper?.apiKey ||
    !azureWhisper?.endpoint ||
    !azureWhisper?.deployment ||
    !azureWhisper?.apiVersion
  ) {
    throw createError({
      statusCode: 500,
      statusMessage: "Azure Whisper configuration is incomplete.",
    });
  }

  try {
    // Parse multipart form data for audio file
    const formData = await readMultipartFormData(event);

    if (!formData || formData.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: "No audio file provided.",
      });
    }

    // Find the audio file in the form data
    const audioFile = formData.find((item) => item.name === "file");

    if (!audioFile || !audioFile.data) {
      throw createError({
        statusCode: 400,
        statusMessage: "Audio file is required.",
      });
    }

    // Create form data for Azure OpenAI
    const azureFormData = new FormData();

    // Create a Blob from the audio data
    const audioBlob = new Blob([audioFile.data], {
      type: audioFile.type || "audio/wav",
    });

    azureFormData.append("file", audioBlob, audioFile.filename || "audio.wav");

    const requestUrl = `${azureWhisper.endpoint}/openai/deployments/${azureWhisper.deployment}/audio/translations?api-version=${azureWhisper.apiVersion}`;

    console.log("Whisper API URL:", requestUrl);

    const azureResponse = await $fetch(requestUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${azureWhisper.apiKey}`,
      },
      body: azureFormData,
    });

    return azureResponse;
  } catch (error: unknown) {
    console.error("Azure Whisper request failed:", error);

    throw createError({
      statusCode: 502,
      statusMessage: "Failed to transcribe audio with Azure Whisper.",
    });
  }
});
