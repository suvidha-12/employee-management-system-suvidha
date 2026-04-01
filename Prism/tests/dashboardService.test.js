const createSeedData = require('../js/data');
const createStorageService = require('../js/storageService');
const createEmployeeService = require('../js/employeeService');
const createDashboardService = require('../js/dashboardService');

function buildDashboardService() {
  const storageService = createStorageService(createSeedData());
  const employeeService = createEmployeeService(storageService);
  return {
    employeeService,
    dashboardService: createDashboardService(employeeService),
  };
}

describe('dashboardService', () => {
  test('getSummary returns correct totals for the seeded dataset', () => {
    const { dashboardService } = buildDashboardService();

    expect(dashboardService.getSummary()).toEqual({
      total: 15,
      active: 10,
      inactive: 5,
      departments: 5,
    });
  });

  test('getDepartmentBreakdown returns per-department counts', () => {
    const { dashboardService } = buildDashboardService();

    const breakdown = dashboardService.getDepartmentBreakdown();

    expect(breakdown).toEqual(expect.arrayContaining([
      { department: 'Engineering', count: 3 },
      { department: 'Marketing', count: 3 },
      { department: 'HR', count: 3 },
      { department: 'Finance', count: 3 },
      { department: 'Operations', count: 3 },
    ]));
  });

  test('getRecentEmployees returns the highest-id records first', () => {
    const { dashboardService } = buildDashboardService();

    const recent = dashboardService.getRecentEmployees(3);

    expect(recent.map((employee) => employee.id)).toEqual([15, 14, 13]);
  });

  test('dashboard summary updates after adding an employee', () => {
    const { employeeService, dashboardService } = buildDashboardService();

    employeeService.add({
      firstName: 'Kiran',
      lastName: 'Paul',
      email: 'kiran.paul@xyz.com',
      phone: '9222233333',
      department: 'Engineering',
      designation: 'Platform Engineer',
      salary: 930000,
      joinDate: '2024-06-01',
      status: 'Active',
    });

    expect(dashboardService.getSummary()).toEqual({
      total: 16,
      active: 11,
      inactive: 5,
      departments: 5,
    });
  });
});
