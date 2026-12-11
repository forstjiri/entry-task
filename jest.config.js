module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapper: {
    '\\.module\\.css$': '<rootDir>/tests/cssModuleMock.js',
    '\\.css$': '<rootDir>/tests/styleMock.js',
  },
};
