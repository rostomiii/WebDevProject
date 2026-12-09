
import { defineConfig } from "cypress";

export default defineConfig({
  video: true,
  defaultCommandTimeout: 20000,
  pageLoadTimeout: 120000,

  e2e: {
    baseUrl: "https://daytime-radio-frontend.onrender.com",
    supportFile: false,
    testIsolation: true
  }
});
