import { defineConfig, devices } from "@playwright/test";

// Compila el sitio y prueba esa versión, no la de desarrollo.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: 0,
  use: { baseURL: "http://localhost:4321" },
  projects: [
    { name: "android", use: { ...devices["Pixel 7"] } },
    { name: "iphone", use: { ...devices["iPhone 14"] } },
  ],
  webServer: {
    command: "npm run build && npm run preview -- --port 4321",
    url: "http://localhost:4321",
    // Número ficticio: las pruebas además bloquean la salida a WhatsApp.
    env: { PUBLIC_APP_MODE: "demo", PUBLIC_DEMO_WHATSAPP: "525500000000", PUBLIC_SITE_URL: "https://demo.example" },
    reuseExistingServer: false,
  },
});
