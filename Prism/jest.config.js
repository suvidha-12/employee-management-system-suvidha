module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  collectCoverageFrom: [
    'js/*.js',
    '!js/app.js',
    '!js/uiService.js',
  ],
};
