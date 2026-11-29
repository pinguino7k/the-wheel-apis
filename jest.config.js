// Configuracion de Jest para las pruebas unitarias, de integracion y de contrato
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.js'],
  setupFiles: ['<rootDir>/tests/jest.setup.js'],
  collectCoverageFrom: ['shared/**/*.js', 'services/**/*.js', 'gateway/**/*.js', '!**/index.js'],
  coverageDirectory: 'reports/coverage',
  testTimeout: 30000
};
