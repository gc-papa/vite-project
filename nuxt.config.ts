// https://nuxt.com/docs/api/configuration/nuxt-config
const env =
  (
    globalThis as unknown as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process?.env ?? {};

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: ["@nuxt/ui"],
  css: ["~/assets/main.css"],
  vite: {
    optimizeDeps: {
      include: ["pdfjs-dist"],
    },
    define: {
      global: "globalThis",
    },
  },
  runtimeConfig: {
    azureOpenAi: {
      apiKey: env.AZURE_OPENAI_API_KEY,
      endpoint: env.AZURE_OPENAI_ENDPOINT,
      deployment: env.AZURE_OPENAI_DEPLOYMENT,
      apiVersion: env.AZURE_OPENAI_API_VERSION,
    },
    azureWhisper: {
      apiKey: env.AZURE_OPENAI_API_KEY,
      endpoint: env.AZURE_OPENAI_ENDPOINT,
      deployment: env.AZURE_OPENAI_WHISPER_DEPLOYMENT,
      apiVersion: env.AZURE_OPENAI_WHISPER_API_VERSION,
    },
  },
});
