module.exports = {
  preset: 'ts-jest', testEnvironment: 'node', testMatch: ['**/test/**/*.test.ts'],
  setupFiles: ['<rootDir>/test/env.ts'], collectCoverageFrom: ['src/**/*.ts','!src/server.ts'],
  coverageReporters: ['text','json-summary','lcov'],
  coverageThreshold: {global: {lines:90, branches:90}}, testTimeout: 20000
};
