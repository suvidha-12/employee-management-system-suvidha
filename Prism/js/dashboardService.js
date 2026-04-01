(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory;
    return;
  }

  root.PrismApp = root.PrismApp || {};
  root.PrismApp.createDashboardService = factory;
  root.PrismApp.dashboardService = factory(root.PrismApp.employeeService);
})(typeof globalThis !== 'undefined' ? globalThis : this, function createDashboardService(employeeService) {
  if (!employeeService) {
    throw new Error('employeeService is required to create dashboardService.');
  }

  /**
   * Calculates the top-level dashboard summary counts.
   * @returns {{total:number,active:number,inactive:number,departments:number}}
   */
  function getSummary() {
    var employees = employeeService.getAll();
    var active = employees.filter(function (employee) {
      return employee.status === 'Active';
    }).length;
    var inactive = employees.filter(function (employee) {
      return employee.status === 'Inactive';
    }).length;

    return {
      total: employees.length,
      active: active,
      inactive: inactive,
      departments: employeeService.getUniqueDepartments().length,
    };
  }

  /**
   * Returns department-wise employee counts.
   * @returns {Array<{department:string,count:number}>}
   */
  function getDepartmentBreakdown() {
    return employeeService.getAll().reduce(function (breakdown, employee) {
      var existing = breakdown.find(function (item) {
        return item.department === employee.department;
      });

      if (existing) {
        existing.count += 1;
      } else {
        breakdown.push({
          department: employee.department,
          count: 1,
        });
      }

      return breakdown;
    }, []).sort(function (left, right) {
      return right.count - left.count || left.department.localeCompare(right.department);
    });
  }

  /**
   * Returns the most recently added employees using the highest identifiers.
   * @param {number} count
   * @returns {Array<Object>}
   */
  function getRecentEmployees(count) {
    var size = Number(count || 5);
    return employeeService.getAll()
      .sort(function (left, right) {
        return Number(right.id) - Number(left.id);
      })
      .slice(0, size);
  }

  return {
    getSummary: getSummary,
    getDepartmentBreakdown: getDepartmentBreakdown,
    getRecentEmployees: getRecentEmployees,
  };
});
