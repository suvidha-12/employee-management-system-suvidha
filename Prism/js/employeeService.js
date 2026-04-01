(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory;
    return;
  }

  root.PrismApp = root.PrismApp || {};
  root.PrismApp.createEmployeeService = factory;
  root.PrismApp.employeeService = factory(root.PrismApp.storageService);
})(typeof globalThis !== 'undefined' ? globalThis : this, function createEmployeeService(storageService) {
  if (!storageService) {
    throw new Error('storageService is required to create employeeService.');
  }

  function normalizeText(value) {
    return String(value || '').trim().toLowerCase();
  }

  /**
   * Returns all employee records.
   * @returns {Array<Object>}
   */
  function getAll() {
    return storageService.getAll();
  }

  /**
   * Returns an employee by identifier.
   * @param {number|string} id
   * @returns {Object|null}
   */
  function getById(id) {
    return storageService.getById(id);
  }

  /**
   * Creates an employee record with the next available identifier.
   * @param {Object} data
   * @returns {Object}
   */
  function add(data) {
    var employee = Object.assign({}, data, {
      id: storageService.nextId(),
      salary: Number(data.salary),
    });

    return storageService.add(employee);
  }

  /**
   * Updates an existing employee record.
   * @param {number|string} id
   * @param {Object} data
   * @returns {Object|null}
   */
  function update(id, data) {
    var payload = Object.assign({}, data, {
      salary: Number(data.salary),
    });

    return storageService.update(id, payload);
  }

  /**
   * Removes an employee record.
   * @param {number|string} id
   * @returns {Object|null}
   */
  function remove(id) {
    return storageService.remove(id);
  }

  /**
   * Searches employees by full name or email.
   * @param {string} query
   * @param {Array<Object>} [employees]
   * @returns {Array<Object>}
   */
  function search(query, employees) {
    var source = Array.isArray(employees) ? employees.slice() : getAll();
    var normalizedQuery = normalizeText(query);

    if (!normalizedQuery) {
      return source;
    }

    return source.filter(function (employee) {
      var fullName = normalizeText(employee.firstName + ' ' + employee.lastName);
      var email = normalizeText(employee.email);
      return fullName.indexOf(normalizedQuery) !== -1 || email.indexOf(normalizedQuery) !== -1;
    });
  }

  /**
   * Filters employees by department.
   * @param {string} department
   * @param {Array<Object>} [employees]
   * @returns {Array<Object>}
   */
  function filterByDepartment(department, employees) {
    var source = Array.isArray(employees) ? employees.slice() : getAll();
    var normalizedDepartment = normalizeText(department);

    if (!normalizedDepartment || normalizedDepartment === 'all departments') {
      return source;
    }

    return source.filter(function (employee) {
      return normalizeText(employee.department) === normalizedDepartment;
    });
  }

  /**
   * Filters employees by employment status.
   * @param {string} status
   * @param {Array<Object>} [employees]
   * @returns {Array<Object>}
   */
  function filterByStatus(status, employees) {
    var source = Array.isArray(employees) ? employees.slice() : getAll();
    var normalizedStatus = normalizeText(status);

    if (!normalizedStatus || normalizedStatus === 'all') {
      return source;
    }

    return source.filter(function (employee) {
      return normalizeText(employee.status) === normalizedStatus;
    });
  }

  /**
   * Applies search and filter criteria together using AND logic.
   * @param {string} searchQuery
   * @param {string} department
   * @param {string} status
   * @returns {Array<Object>}
   */
  function applyFilters(searchQuery, department, status) {
    var bySearch = search(searchQuery);
    var byDepartment = filterByDepartment(department, bySearch);
    return filterByStatus(status, byDepartment);
  }

  /**
   * Sorts employees by name, salary, or join date.
   * @param {string} field
   * @param {string} direction
   * @param {Array<Object>} [employees]
   * @returns {Array<Object>}
   */
  function sortBy(field, direction, employees) {
    var source = Array.isArray(employees) ? employees.slice() : getAll();
    var sortField = field || 'name';
    var sortDirection = direction === 'desc' ? -1 : 1;

    return source.sort(function (left, right) {
      var leftValue;
      var rightValue;

      if (sortField === 'salary') {
        leftValue = Number(left.salary);
        rightValue = Number(right.salary);
      } else if (sortField === 'joinDate') {
        leftValue = new Date(left.joinDate).getTime();
        rightValue = new Date(right.joinDate).getTime();
      } else {
        leftValue = normalizeText(left.lastName + ' ' + left.firstName);
        rightValue = normalizeText(right.lastName + ' ' + right.firstName);
      }

      if (leftValue < rightValue) {
        return -1 * sortDirection;
      }

      if (leftValue > rightValue) {
        return 1 * sortDirection;
      }

      return 0;
    });
  }

  /**
   * Returns the unique department list available in the current store.
   * @returns {Array<string>}
   */
  function getUniqueDepartments() {
    return getAll().reduce(function (departments, employee) {
      if (departments.indexOf(employee.department) === -1) {
        departments.push(employee.department);
      }
      return departments;
    }, []).sort();
  }

  return {
    getAll: getAll,
    getById: getById,
    add: add,
    update: update,
    remove: remove,
    search: search,
    filterByDepartment: filterByDepartment,
    filterByStatus: filterByStatus,
    applyFilters: applyFilters,
    sortBy: sortBy,
    getUniqueDepartments: getUniqueDepartments,
  };
});
