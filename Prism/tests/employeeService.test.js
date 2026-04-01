const createSeedData = require('../js/data');
const createStorageService = require('../js/storageService');
const createEmployeeService = require('../js/employeeService');

function buildEmployeeService() {
  const storageService = createStorageService(createSeedData());
  return createEmployeeService(storageService);
}

describe('employeeService', () => {
  test('add assigns the next id and persists the new employee', () => {
    const employeeService = buildEmployeeService();

    const created = employeeService.add({
      firstName: 'Zoya',
      lastName: 'Khan',
      email: 'zoya.khan@xyz.com',
      phone: '9000011111',
      department: 'Engineering',
      designation: 'Backend Developer',
      salary: 910000,
      joinDate: '2024-02-01',
      status: 'Active',
    });

    expect(created.id).toBe(16);
    expect(employeeService.getById(16)).toMatchObject({
      firstName: 'Zoya',
      email: 'zoya.khan@xyz.com',
    });
  });

  test('applyFilters uses AND logic across search, department, and status', () => {
    const employeeService = buildEmployeeService();

    const results = employeeService.applyFilters('meera', 'Marketing', 'Active');

    expect(results).toHaveLength(1);
    expect(results[0].email).toBe('meera.iyer@xyz.com');
  });

  test('sortBy supports salary descending', () => {
    const employeeService = buildEmployeeService();

    const results = employeeService.sortBy('salary', 'desc');

    expect(results[0].salary).toBeGreaterThanOrEqual(results[1].salary);
    expect(results[0].email).toBe('vikram.joshi@xyz.com');
  });

  test('remove deletes an employee without reusing ids for the next add', () => {
    const employeeService = buildEmployeeService();

    employeeService.remove(15);
    const created = employeeService.add({
      firstName: 'Leena',
      lastName: 'Thomas',
      email: 'leena.thomas@xyz.com',
      phone: '9111122222',
      department: 'HR',
      designation: 'HR Associate',
      salary: 470000,
      joinDate: '2024-09-09',
      status: 'Active',
    });

    expect(employeeService.getById(15)).toBeNull();
    expect(created.id).toBe(16);
  });
});
