const nextJest = require('next/jest');

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './',
});

// Add any custom config to be passed to Jest
const config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
};

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
const asyncConfig = createJestConfig(config);

module.exports = async () => {
  const resolvedConfig = await asyncConfig();
  resolvedConfig.transformIgnorePatterns = [
    'node_modules/(?!(isomorphic-dompurify|@exodus/bytes|html-encoding-sniffer|whatwg-url|data-urls|abab|tr46|decimal.js)/)',
  ];
  
  // Apply polyfills for JSDOM
  const oldSetup = resolvedConfig.setupFilesAfterEnv || [];
  resolvedConfig.setupFilesAfterEnv = [
    ...oldSetup,
    '<rootDir>/tests/setup.ts'
  ];
  
  return resolvedConfig;
};
