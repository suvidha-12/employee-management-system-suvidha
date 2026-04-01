const createSeedData = require('../js/data');
const createStorageService = require('../js/storageService');
const createAuthService = require('../js/authService');

function buildAuthService() {
  const storageService = createStorageService(createSeedData());
  return createAuthService(storageService);
}

describe('authService', () => {
  test('login succeeds with seeded admin credentials', () => {
    const authService = buildAuthService();

    const user = authService.login('admin', 'admin123');

    expect(user).toEqual({ username: 'admin' });
    expect(authService.isLoggedIn()).toBe(true);
  });

  test('signup rejects duplicate usernames', () => {
    const authService = buildAuthService();

    expect(() => authService.signup('admin', 'another123')).toThrow('Username already exists.');
  });

  test('logout clears the active session', () => {
    const authService = buildAuthService();

    authService.login('admin', 'admin123');
    authService.logout();

    expect(authService.isLoggedIn()).toBe(false);
    expect(authService.getCurrentUser()).toBeNull();
  });

  test('login hides which credential was wrong', () => {
    const authService = buildAuthService();

    expect(() => authService.login('admin', 'bad-password')).toThrow('Invalid username or password.');
  });
});
