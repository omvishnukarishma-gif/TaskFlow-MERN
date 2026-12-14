import { defineConfig } from "vitest/config";

export default defineConfig({
  esbuild: {
    jsx: "automatic",
  },
  test: {
    projects: [
      {
        test: {
          name: "server",
          include: ["server/test/**/*.test.js"],
          environment: "node",
          setupFiles: ["./server/test/setup.js"],
        },
      },
      {
        esbuild: {
          jsx: "automatic",
        },
        test: {
          name: "client",
          include: ["client/src/**/*.test.{js,jsx}"],
          environment: "jsdom",
          setupFiles: ["./client/src/test.setup.js"],
        },
      },
    ],
  },
});
