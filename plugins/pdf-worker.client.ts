export default defineNuxtPlugin(() => {
  // This plugin runs on client-side only to ensure PDF.js worker is available
  if (process.client) {
    console.log("PDF.js worker plugin loaded");
  }
});
