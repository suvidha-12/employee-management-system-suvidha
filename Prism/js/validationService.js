(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory;
    return;
  }

  root.PrismApp = root.PrismApp || {};
  root.PrismApp.createValidationService = factory;
  root.PrismApp.validationService = factory(root.PrismApp.employeeService, root.PrismApp.authService);
})(typeof globalThis !== 'undefined' ? globalThis : this, function createValidationService(employeeService, authService) {
  if (!employeeService || !authService) {
    throw new Error('employeeService and authService are required to create validationService.');
  }

  var allowedDepartments = ['Engineering', 'Marketing', 'HR', 'Finance', 'Operations'];

  function normalize(value) {
    return String(value || '').trim();
  }

  /**
   * Validates login and signup form data.
   * @param {Object} formData
   * @param {string} mode
   * @returns {Object}
   */
  function validateAuthForm(formData, mode) {
    var errors = {};
    var username = normalize(formData.username);
    var password = String(formData.password || '');
    var formMode = mode || 'login';

    if (!username) {
      errors.username = 'Username is required.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    if (formMode === 'signup') {
      var confirmPassword = String(formData.confirmPassword || '');

      if (password && password.length < 6) {
        errors.password = 'Password must be at least 6 characters.';
      }

      if (!confirmPassword) {
        errors.confirmPassword = 'Confirm Password is required.';
      } else if (password !== confirmPassword) {
        errors.confirmPassword = 'Password and Confirm Password must match.';
      }

      if (username && authService.usernameExists(username)) {
        errors.username = 'Username already exists. Choose another username.';
      }
    }

    return errors;
  }

  /**
   * Validates employee form data.
   * @param {Object} formData
   * @returns {Object}
   */
  function validateEmployeeForm(formData) {
    var errors = {};
    var fields = [
      'firstName',
      'lastName',
      'email',
      'phone',
      'department',
      'designation',
      'salary',
      'joinDate',
      'status',
    ];

    fields.forEach(function (field) {
      if (!normalize(formData[field])) {
        errors[field] = 'This field is required.';
      }
    });

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Enter a valid email address.';
    }

    if (formData.phone && !/^\d{10}$/.test(String(formData.phone).trim())) {
      errors.phone = 'Phone number must be exactly 10 digits.';
    }

    if (formData.salary && (isNaN(Number(formData.salary)) || Number(formData.salary) <= 0)) {
      errors.salary = 'Salary must be a positive number.';
    }

    if (formData.joinDate && !/^\d{4}-\d{2}-\d{2}$/.test(String(formData.joinDate).trim())) {
      errors.joinDate = 'Join Date must be in YYYY-MM-DD format.';
    }

    if (formData.status && ['Active', 'Inactive'].indexOf(formData.status) === -1) {
      errors.status = 'Select a valid status.';
    }

    if (formData.department && allowedDepartments.indexOf(formData.department) === -1) {
      errors.department = 'Select a valid department.';
    }

    if (formData.email) {
      var currentId = Number(formData.id || 0);
      var duplicate = employeeService.getAll().find(function (employee) {
        return String(employee.email || '').trim().toLowerCase() === String(formData.email || '').trim().toLowerCase()
          && Number(employee.id) !== currentId;
      });

      if (duplicate) {
        errors.email = 'An employee with this email already exists.';
      }
    }

    return errors;
  }

  return {
    validateEmployeeForm: validateEmployeeForm,
    validateAuthForm: validateAuthForm,
  };
});
