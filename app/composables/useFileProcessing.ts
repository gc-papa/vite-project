/**
 * @file useFileProcessing.ts
 * @description Composable for handling file uploads, processing, and text extraction
 * @version 1.0.0
 */

import type { UploadedFile } from "~/types";

/**
 * Composable for managing file processing operations
 * Handles PDF extraction, image OCR, text file reading, and audio transcription
 *
 * @returns {Object} File processing utilities and state
 */
export const useFileProcessing = () => {
  const processingStatus = ref("");
  const isProcessingFiles = ref(false);

  /**
   * Maps file MIME type to appropriate icon
   * @param {string} fileType - MIME type of the file
   * @returns {string} Icon name compatible with UIcon
   */
  const getFileIcon = (fileType: string): string => {
    if (fileType.startsWith("image/")) return "i-heroicons-photo";
    if (fileType === "application/pdf") return "i-heroicons-document-text";
    if (fileType.startsWith("text/")) return "i-heroicons-document";
    if (fileType.includes("word")) return "i-heroicons-document";
    if (fileType.startsWith("audio/")) return "i-heroicons-speaker-wave";
    return "i-heroicons-document";
  };

  /**
   * Extracts text from native PDF documents
   * Falls back to OCR for scanned documents
   *
   * @param {string} pdfData - Base64 encoded PDF data
   * @returns {Promise<string>} Extracted text from PDF
   * @throws {Error} If PDF processing fails
   */
  const extractTextFromPDF = async (pdfData: string): Promise<string> => {
    try {
      processingStatus.value = "Loading PDF processor...";

      // Dynamic import to avoid SSR issues
      const pdfjsLib = await import("pdfjs-dist");

      // Use local worker file to avoid CORS issues
      console.log("Configuring PDF.js with local worker file");

      // Use the local worker file we copied to public directory
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/js/pdf.worker.min.mjs";

      console.log(
        "PDF.js configured with local worker:",
        pdfjsLib.GlobalWorkerOptions.workerSrc
      );

      // Convert data URL to array buffer
      const base64Content = pdfData.split(",")[1];
      if (!base64Content)
        return "Unable to process PDF file - invalid data format.";

      processingStatus.value = "Converting PDF data...";

      const binaryString = atob(base64Content);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      processingStatus.value = "Loading PDF document...";

      // Load PDF document
      const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
      console.log(`PDF loaded successfully: ${pdf.numPages} pages`);

      let fullText = "";
      let hasSelectableText = false;

      // First try to extract selectable text
      processingStatus.value = "Extracting text from PDF pages...";

      for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 5); pageNum++) {
        processingStatus.value = `Reading page ${pageNum}/${Math.min(
          pdf.numPages,
          5
        )}...`;

        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(" ")
          .trim();

        console.log(`Page ${pageNum} text length:`, pageText.length);

        if (pageText.length > 10) {
          // If meaningful text found
          hasSelectableText = true;
          fullText += `\n--- Page ${pageNum} ---\n${pageText}\n`;
        }
      }

      console.log("Total extracted text length:", fullText.length);
      console.log("Has selectable text:", hasSelectableText);

      // If no selectable text found, try OCR
      if (!hasSelectableText || fullText.trim().length < 50) {
        console.log("Starting OCR process...");
        processingStatus.value = "No selectable text found, starting OCR...";
        const ocrText = await performOCROnPDF(pdf);
        fullText = ocrText;
      }

      const result =
        fullText ||
        "No text content could be extracted from this PDF. It may be empty, corrupted, or contain only non-text elements like images or charts.";
      console.log("Final result length:", result.length);

      return result;
    } catch (error) {
      console.error("PDF extraction error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return `Error extracting text from PDF: ${errorMessage}. The file may be corrupted, password-protected, or contain only images.`;
    }
  };

  /**
   * Performs OCR on PDF pages using Tesseract.js
   * Renders PDF pages as images and extracts text
   *
   * @param {any} pdf - PDF.js document instance
   * @returns {Promise<string>} OCR extracted text
   */
  const performOCROnPDF = async (pdf: any): Promise<string> => {
    try {
      const Tesseract = await import("tesseract.js");
      let ocrText = "";

      // Process first 3 pages with OCR
      for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 3); pageNum++) {
        const page = await pdf.getPage(pageNum);

        // Render page as canvas
        const viewport = page.getViewport({ scale: 2.0 }); // Higher resolution for better OCR
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
          await page.render({
            canvasContext: context,
            viewport: viewport,
          }).promise;

          // Convert canvas to image data for OCR
          const imageData = canvas.toDataURL("image/png");

          // Perform OCR
          const {
            data: { text },
          } = await Tesseract.recognize(imageData, "eng", {
            logger: (m) => {
              if (m.status === "recognizing text") {
                console.log(
                  `OCR Progress Page ${pageNum}: ${Math.round(
                    m.progress * 100
                  )}%`
                );
              }
            },
          });

          if (text.trim()) {
            ocrText += `\n--- Page ${pageNum} (OCR) ---\n${text.trim()}\n`;
          }
        }
      }

      return ocrText || "OCR could not extract readable text from this PDF.";
    } catch (error) {
      console.error("OCR error:", error);
      return "OCR processing failed. This might be a scanned document that requires manual text extraction.";
    }
  };

  /**
   * Analyzes images and extracts text using OCR
   *
   * @param {string} imageData - Base64 encoded image data
   * @returns {Promise<string>} Image analysis and extracted text
   */
  const analyzeImage = async (imageData: string): Promise<string> => {
    try {
      // Create image element to get dimensions and basic info
      const img = new Image();
      img.src = imageData;

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load image"));
      });

      const format = imageData.split(";")[0]?.split(":")[1] || "unknown";
      let description = `Image Details:\n- Dimensions: ${img.width} x ${img.height} pixels\n- Format: ${format}\n`;

      // Try OCR text extraction
      try {
        const Tesseract = await import("tesseract.js");

        description += "\nExtracting text with OCR...\n";

        const {
          data: { text, confidence },
        } = await Tesseract.recognize(imageData, "eng", {
          logger: (m) => {
            if (m.status === "recognizing text") {
              console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
            }
          },
        });

        if (text.trim() && confidence > 30) {
          description += `\nExtracted Text (${Math.round(
            confidence
          )}% confidence):\n${text.trim()}\n`;
        } else if (text.trim()) {
          description += `\nExtracted Text (Low confidence - ${Math.round(
            confidence
          )}%):\n${text.trim()}\n`;
        } else {
          description += "\nNo readable text detected in image.\n";
        }
      } catch (ocrError) {
        console.log("OCR not available, trying browser APIs");

        // Fallback to browser's experimental text detection if available
        if ("createImageBitmap" in window && "TextDetector" in window) {
          try {
            const bitmap = await createImageBitmap(img);
            const textDetector = new (window as any).TextDetector();
            const detectedText = await textDetector.detect(bitmap);

            if (detectedText.length > 0) {
              description += "\nDetected Text (Browser API):\n";
              detectedText.forEach((text: any, index: number) => {
                description += `${index + 1}. ${text.rawValue}\n`;
              });
            } else {
              description += "\nNo text detected in image (Browser API).";
            }
          } catch (textError) {
            description += "\nText detection not available in this browser.";
          }
        } else {
          description +=
            "\nNote: Text extraction from images is processing in background.";
        }
      }

      return description;
    } catch (error) {
      console.error("Image analysis error:", error);
      return "Error analyzing image. Please ensure the image is valid.";
    }
  };

  /**
   * Extracts text from plain text files
   *
   * @param {string} fileData - Base64 encoded file content
   * @returns {Promise<string>} Extracted text content
   */
  const extractTextFromFile = async (fileData: string): Promise<string> => {
    try {
      // Extract text from base64 data URL
      const base64Content = fileData.split(",")[1];
      if (!base64Content) return "Unable to extract content from file.";
      const decodedContent = atob(base64Content);
      return decodedContent;
    } catch (error) {
      return "Unable to extract text from file.";
    }
  };

  /**
   * Transcribes audio using Azure Whisper API
   * Converts audio to text via server-side API call
   *
   * @param {string} audioData - Base64 encoded audio data
   * @returns {Promise<string>} Transcribed text
   */
  const transcribeAudio = async (audioData: string): Promise<string> => {
    try {
      processingStatus.value = "Transcribing audio with Azure Whisper...";

      // Convert base64 to blob
      const base64Content = audioData.split(",")[1];
      if (!base64Content)
        return "Unable to process audio file - invalid format.";

      const binaryString = atob(base64Content);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const audioBlob = new Blob([bytes], { type: "audio/wav" });
      const audioSizeKB = Math.round(audioBlob.size / 1024);

      console.log("Audio file size:", audioSizeKB, "KB");

      // Create form data for API
      const formData = new FormData();
      formData.append("file", audioBlob, "audio.wav");

      // Call Azure Whisper API
      const response = await $fetch<{ text: string }>("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      const transcriptionText = response?.text || "No transcription available";

      let result = `Audio Transcription:\n- Size: ${audioSizeKB} KB\n- Format: WAV\n\n`;
      result += `Transcribed Text:\n${transcriptionText}`;

      console.log("Transcription completed, length:", transcriptionText.length);

      return result;
    } catch (error) {
      console.error("Audio transcription error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return `Audio transcription failed: ${errorMessage}. Please check your Azure Whisper configuration.`;
    }
  };

  /**
   * Processes uploaded files based on their type
   * Routes files to appropriate extraction/processing functions
   *
   * @param {UploadedFile[]} files - Array of files to process
   * @returns {Promise<string>} Combined processed content from all files
   */
  const processFiles = async (files: UploadedFile[]): Promise<string> => {
    if (files.length === 0) return "";

    isProcessingFiles.value = true;
    let processedContent = "";

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file) continue;

      try {
        processingStatus.value = `Processing file ${i + 1}/${files.length}: ${
          file.name
        }`;

        if (file.type.startsWith("image/")) {
          processingStatus.value = `Analyzing image: ${file.name}`;
          processedContent += `\n\n[Image: ${file.name}]\n`;
          processedContent += await analyzeImage(file.data as string);
        } else if (file.type === "application/pdf") {
          processingStatus.value = `Extracting text from PDF: ${file.name}`;
          processedContent += `\n\n[PDF Document: ${file.name}]\n`;
          const extractedText = await extractTextFromPDF(file.data as string);
          console.log(
            "PDF extraction result:",
            extractedText.length,
            "characters"
          );
          processedContent += extractedText;
        } else if (file.type.startsWith("text/")) {
          processingStatus.value = `Reading text file: ${file.name}`;
          processedContent += `\n\n[Text File: ${file.name}]\n`;
          processedContent += await extractTextFromFile(file.data as string);
        } else if (file.type.startsWith("audio/")) {
          processingStatus.value = `Processing audio: ${file.name}`;
          processedContent += `\n\n[Audio Recording: ${file.name}]\n`;
          processedContent += await transcribeAudio(file.data as string);
        }
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
        processedContent += `\n\n[Error processing ${file.name}: ${
          error instanceof Error ? error.message : "Unable to extract content"
        }]\n`;
      }
    }

    isProcessingFiles.value = false;
    processingStatus.value = "";
    console.log("Total processed content length:", processedContent.length);

    return processedContent;
  };

  return {
    getFileIcon,
    extractTextFromPDF,
    analyzeImage,
    extractTextFromFile,
    transcribeAudio,
    processFiles,
    processingStatus: readonly(processingStatus),
    isProcessingFiles: readonly(isProcessingFiles),
  };
};
