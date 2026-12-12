module.exports = {
  projects: [
    {
      displayName: 'unit',
      testEnvironment: 'jsdom',
      testPathIgnorePatterns: ['<rootDir>/tests/integration/'],
      setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
      moduleNameMapper: {
        '\\.module\\.css$': '<rootDir>/tests/cssModuleMock.js',
        '\\.css$': '<rootDir>/tests/styleMock.js',
      },
    },
    {
      displayName: 'integration',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/tests/integration/**/*.test.[jt]s'],
    },
  ],
};
