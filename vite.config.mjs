import { defineConfig } from "vite";

export default defineConfig({
  server: {
    open: "/index.html",
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true
  },
  root: "src",
  test: {
    globals: true,
    environment: 'node',
    include: ['**/__tests__/**/*.test.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['algorithm/**/*.js'],
      exclude: ['algorithm/benchmark_tests.js']
    }
  }
});
