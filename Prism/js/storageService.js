(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory;
    return;
  }

  root.PrismApp = root.PrismApp || {};
  root.PrismApp.createStorageService = factory;
  root.PrismApp.storageService = factory(root.PrismApp.dataStore);
})(typeof globalThis !== 'undefined' ? globalThis : this, function createStorageService(dataStore) {
  if (!dataStore) {
    throw new Error('A data store is required to create storageService.');
  }

  var store = {
    admins:
    JSON.parse(localStorage.getItem('admins')) ||
    Array.isArray(dataStore.admins) ? deepClone(dataStore.admins) : [],
    employees: Array.isArray(dataStore.employees) ? deepClone(dataStore.employees) : [],
  };
  var lastEmployeeId = store.employees.reduce(function (max, employee) {
    return Math.max(max, Number(employee.id));
  }, 0);

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  /**
   * Returns all employees from the in-memory store.
   * @returns {Array<Object>}
   */
  function getAll() {
    return deepClone(store.employees);
  }

  /**
   * Finds an employee by identifier.
   * @param {number|string} id
   * @returns {Object|null}
   */
  function getById(id) {
    var employeeId = Number(id);
    var employee = store.employees.find(function (item) {
      return Number(item.id) === employeeId;
    });

    return employee ? deepClone(employee) : null;
  }

  /**
   * Adds a new employee record to the store.
   * @param {Object} employee
   * @returns {Object}
   */
  function add(employee) {
    var record = deepClone(employee);
    lastEmployeeId = Math.max(lastEmployeeId, Number(record.id || 0));
    store.employees.push(record);
    return deepClone(record);
  }

  /**
   * Updates an existing employee record.
   * @param {number|string} id
   * @param {Object} data
   * @returns {Object|null}
   */
  function update(id, data) {
    var employeeId = Number(id);
    var index = store.employees.findIndex(function (item) {
      return Number(item.id) === employeeId;
    });

    if (index === -1) {
      return null;
    }

    store.employees[index] = Object.assign({}, store.employees[index], deepClone(data), {
      id: employeeId,
    });

    return deepClone(store.employees[index]);
  }

  /**
   * Removes an employee record by identifier.
   * @param {number|string} id
   * @returns {Object|null}
   */
  function remove(id) {
    var employeeId = Number(id);
    var index = store.employees.findIndex(function (item) {
      return Number(item.id) === employeeId;
    });

    if (index === -1) {
      return null;
    }

    var removed = store.employees.splice(index, 1)[0];
    return deepClone(removed);
  }

  /**
   * Returns the next available auto-increment employee identifier.
   * @returns {number}
   */
  function nextId() {
    lastEmployeeId += 1;
    return lastEmployeeId;
  }

  /**
   * Returns all stored admin credentials.
   * @returns {Array<Object>}
   */
  function getAdmins() {
    return deepClone(store.admins);
  }

  /**
   * Finds an admin by username.
   * @param {string} username
   * @returns {Object|null}
   */
  function findAdminByUsername(username) {
    var normalized = String(username || '').trim().toLowerCase();
    var admin = store.admins.find(function (item) {
      return String(item.username || '').trim().toLowerCase() === normalized;
    });

    return admin ? deepClone(admin) : null;
  }

  /**
   * Adds a new admin credential entry.
   * @param {Object} admin
   * @returns {Object}
   */
  function addAdmin(admin) {
    var record = deepClone(admin);
    store.admins.push(record);
    localStorage.setItem('admins',
      JSON.stringify(store.admins));
    return deepClone(record);
  }

  /**
   * Resets the store for test scenarios.
   * @param {Object} nextState
   * @returns {Object}
   */
  function reset(nextState) {
    store.admins = Array.isArray(nextState.admins) ? deepClone(nextState.admins) : [];
    store.employees = Array.isArray(nextState.employees) ? deepClone(nextState.employees) : [];
    lastEmployeeId = store.employees.reduce(function (max, employee) {
      return Math.max(max, Number(employee.id));
    }, 0);
    return {
      admins: getAdmins(),
      employees: getAll(),
    };
  }

  return {
    getAll: getAll,
    getById: getById,
    add: add,
    update: update,
    remove: remove,
    nextId: nextId,
    getAdmins: getAdmins,
    findAdminByUsername: findAdminByUsername,
    addAdmin: addAdmin,
    reset: reset,
  };
});
