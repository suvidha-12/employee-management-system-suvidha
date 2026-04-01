(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory;
    return;
  }

  root.PrismApp = root.PrismApp || {};
  root.PrismApp.createAuthService = factory;
  root.PrismApp.authService = factory(root.PrismApp.storageService);
})(typeof globalThis !== 'undefined' ? globalThis : this, function createAuthService(storageService) {
  if (!storageService) {
    throw new Error('storageService is required to create authService.');
  }

  var currentUser = null;

  /**
   * Checks whether a username is already registered.
   * @param {string} username
   * @returns {boolean}
   */
  function usernameExists(username) {
    return Boolean(storageService.findAdminByUsername(username));
  }

  /**
   * Registers a new admin account in memory.
   * @param {string} username
   * @param {string} password
   * @returns {Object}
   */
  function signup(username, password) {
    if (usernameExists(username)) {
      throw new Error('Username already exists.');
    }

    var admin = {
      username: String(username || '').trim().toLowerCase(),
      password: String(password || ''),
    };

    return storageService.addAdmin(admin);
  }

  /**
   * Authenticates an admin against the in-memory credentials store.
   * @param {string} username
   * @param {string} password
   * @returns {Object}
   */
  function login(username, password) {
    username = String(username || '').trim().toLowerCase();
    password = String(password || '')
    var admin = storageService.findAdminByUsername(username);

    if (!admin || admin.password !== password) {
      throw new Error('Invalid username or password.');
    }

    currentUser = {
      username: admin.username,
    };

    return getCurrentUser();
  }

  /**
   * Clears the active in-memory session.
   */
  function logout() {
    currentUser = null;
  }

  /**
   * Indicates whether an admin session is active.
   * @returns {boolean}
   */
  function isLoggedIn() {
    return Boolean(currentUser);
  }

  /**
   * Returns the active admin session data.
   * @returns {Object|null}
   */
  function getCurrentUser() {
    return currentUser ? { username: currentUser.username } : null;
  }

  return {
    signup: signup,
    login: login,
    logout: logout,
    isLoggedIn: isLoggedIn,
    getCurrentUser: getCurrentUser,
    usernameExists: usernameExists,
  };
});
