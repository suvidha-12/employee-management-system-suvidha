(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory;
    return;
  }

  root.PrismApp = root.PrismApp || {};
  root.PrismApp.createUiService = factory;
  root.PrismApp.uiService = factory(root.jQuery, root.bootstrap);
})(typeof globalThis !== 'undefined' ? globalThis : this, function createUiService($, bootstrap) {
  if (!$) {
    throw new Error('jQuery is required to create uiService.');
  }

  var modalInstances = {};
  var currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  });

  function getModalInstance(selector) {
    if (!bootstrap || !bootstrap.Modal) {
      return null;
    }

    if (!modalInstances[selector]) {
      modalInstances[selector] = new bootstrap.Modal(document.querySelector(selector));
    }

    return modalInstances[selector];
  }

  function departmentClass(department) {
    return String(department || '').toLowerCase().replace(/\s+/g, '-');
  }

  function statusClass(status) {
    return String(status || '').toLowerCase();
  }

  function formatCurrency(amount) {
    return currencyFormatter.format(Number(amount || 0));
  }

  function formatDate(dateValue) {
    var date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
      return '—';
    }

    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  }

  /**
   * Toggles the visible auth form mode.
   * @param {string} mode
   */
  function showAuthMode(mode) {
    var isSignup = mode === 'signup';
    $('#loginForm').toggleClass('d-none', isSignup);
    $('#signupForm').toggleClass('d-none', !isSignup);
    $('[data-auth-mode="login"]').toggleClass('active', !isSignup);
    $('[data-auth-mode="signup"]').toggleClass('active', isSignup);
  }

  /**
   * Toggles the authenticated application shell.
   * @param {boolean} isAuthenticated
   */
  function showAppShell(isAuthenticated) {
    $('#authView').toggleClass('d-none', isAuthenticated);
    $('#appShell').toggleClass('d-none', !isAuthenticated);
  }

  /**
   * Highlights the current main application view.
   * @param {string} view
   */
  function showMainView(view) {
    var showEmployees = view === 'employees';
    $('#dashboardView').toggleClass('d-none', showEmployees);
    $('#employeesView').toggleClass('d-none', !showEmployees);
    $('[data-view]').removeClass('active');
    $('[data-view="' + view + '"]').addClass('active');
  }

  /**
   * Updates the current user label in the navbar.
   * @param {Object|null} user
   */
  function renderCurrentUser(user) {
    $('#currentUserLabel').text(user && user.username ? user.username : 'Admin');
  }

  /**
   * Renders the dashboard KPI cards.
   * @param {{total:number,active:number,inactive:number,departments:number}} summary
   */
  function renderDashboardCards(summary) {
    var cards = [
      { key: 'total', label: 'Total Employees', icon: 'bi-people-fill', tone: 'primary' },
      { key: 'active', label: 'Active Employees', icon: 'bi-person-check-fill', tone: 'success' },
      { key: 'inactive', label: 'Inactive Employees', icon: 'bi-person-dash-fill', tone: 'danger' },
      { key: 'departments', label: 'Total Departments', icon: 'bi-building-fill', tone: 'info' },
    ];

    var markup = cards.map(function (card) {
      return ''
        + '<div class="col-12 col-md-6 col-xl-3">'
        + '  <article class="summary-card h-100">'
        + '    <div class="d-flex justify-content-between align-items-start gap-3">'
        + '      <div>'
        + '        <p class="summary-label mb-2">' + card.label + '</p>'
        + '        <p class="summary-value mb-0">' + summary[card.key] + '</p>'
        + '      </div>'
        + '      <span class="summary-icon text-bg-' + card.tone + '-subtle text-' + card.tone + '-emphasis">'
        + '        <i class="bi ' + card.icon + '"></i>'
        + '      </span>'
        + '    </div>'
        + '  </article>'
        + '</div>';
    }).join('');

    $('#summaryCards').html(markup);
  }

  /**
   * Renders the department distribution table and progress bars.
   * @param {Array<{department:string,count:number}>} breakdown
   */
  function renderDepartmentBreakdown(breakdown) {
    var maxCount = breakdown.reduce(function (max, item) {
      return Math.max(max, item.count);
    }, 0) || 1;

    var rows = breakdown.map(function (item) {
      var width = Math.max((item.count / maxCount) * 100, 8);
      return ''
        + '<tr>'
        + '  <td><span class="department-badge ' + departmentClass(item.department) + '">' + item.department + '</span></td>'
        + '  <td class="w-100">'
        + '    <div class="department-bar-track">'
        + '      <div class="department-bar-fill" style="width:' + width + '%"></div>'
        + '    </div>'
        + '  </td>'
        + '  <td class="text-end fw-semibold">' + item.count + '</td>'
        + '</tr>';
    }).join('');

    $('#departmentBreakdown').html(
      '<div class="table-responsive">'
      + '<table class="table align-middle department-breakdown-table mb-0">'
      + '<thead><tr><th>Department</th><th>Distribution</th><th class="text-end">Count</th></tr></thead>'
      + '<tbody>' + rows + '</tbody>'
      + '</table>'
      + '</div>'
    );
  }

  /**
   * Renders the recent employee list.
   * @param {Array<Object>} employees
   */
  function renderRecentEmployees(employees) {
    if (!employees.length) {
      $('#recentEmployees').html('<div class="empty-state">No recent employees available.</div>');
      return;
    }

    var items = employees.map(function (employee) {
      return ''
        + '<article class="recent-item">'
        + '  <div class="d-flex align-items-center gap-3">'
        + '    <span class="recent-id">#' + employee.id + '</span>'
        + '    <div>'
        + '      <p class="recent-name mb-1">' + employee.firstName + ' ' + employee.lastName + '</p>'
        + '      <p class="text-secondary mb-0">' + employee.designation + '</p>'
        + '    </div>'
        + '  </div>'
        + '  <div class="d-flex flex-wrap justify-content-end gap-2">'
        + '    <span class="department-badge ' + departmentClass(employee.department) + '">' + employee.department + '</span>'
        + '    <span class="status-badge ' + statusClass(employee.status) + '">' + employee.status + '</span>'
        + '  </div>'
        + '</article>';
    }).join('');

    $('#recentEmployees').html('<div class="recent-list">' + items + '</div>');
  }

  /**
   * Shows a spinner while the employee table refreshes.
   */
  function showEmployeeTableLoading() {
    $('#employeeTableBody').html(
      '<tr><td colspan="9" class="loading-state">'
      + '<div class="d-flex flex-column align-items-center gap-2">'
      + '<div class="spinner-border text-primary" role="status" aria-hidden="true"></div>'
      + '<span>Loading employees...</span>'
      + '</div>'
      + '</td></tr>'
    );
  }

  /**
   * Renders the employee list table.
   * @param {Array<Object>} employees
   */
  function renderEmployeeTable(employees) {
    $('#recordCount').text('Showing ' + employees.length + ' employee' + (employees.length === 1 ? '' : 's'));

    if (!employees.length) {
      $('#employeeTableBody').html(
        '<tr><td colspan="9" class="empty-state">No employees found. Adjust your search or filters.</td></tr>'
      );
      return;
    }

    var rows = employees.map(function (employee) {
      return ''
        + '<tr>'
        + '  <td class="fw-semibold">#' + employee.id + '</td>'
        + '  <td><div class="employee-name">' + employee.firstName + ' ' + employee.lastName + '</div></td>'
        + '  <td>' + employee.email + '</td>'
        + '  <td><span class="department-badge ' + departmentClass(employee.department) + '">' + employee.department + '</span></td>'
        + '  <td>' + employee.designation + '</td>'
        + '  <td>' + formatCurrency(employee.salary) + '</td>'
        + '  <td>' + formatDate(employee.joinDate) + '</td>'
        + '  <td><span class="status-badge ' + statusClass(employee.status) + '">' + employee.status + '</span></td>'
        + '  <td class="text-end">'
        + '    <div class="d-inline-flex gap-2">'
        + '      <button class="btn btn-outline-primary btn-sm table-action-btn" type="button" data-action="view" data-id="' + employee.id + '" aria-label="View employee">'
        + '        <i class="bi bi-eye"></i>'
        + '      </button>'
        + '      <button class="btn btn-outline-secondary btn-sm table-action-btn" type="button" data-action="edit" data-id="' + employee.id + '" aria-label="Edit employee">'
        + '        <i class="bi bi-pencil"></i>'
        + '      </button>'
        + '      <button class="btn btn-outline-danger btn-sm table-action-btn" type="button" data-action="delete" data-id="' + employee.id + '" aria-label="Delete employee">'
        + '        <i class="bi bi-trash"></i>'
        + '      </button>'
        + '    </div>'
        + '  </td>'
        + '</tr>';
    }).join('');

    $('#employeeTableBody').html(rows);
  }

  /**
   * Populates the dynamic department filter dropdown.
   * @param {Array<string>} departments
   */
  function fillDepartmentFilter(departments) {
    var options = ['<option value="All Departments">All Departments</option>']
      .concat(departments.map(function (department) {
        return '<option value="' + department + '">' + department + '</option>';
      }))
      .join('');

    $('#departmentFilter').html(options);
  }

  /**
   * Populates the employee form department select.
   * @param {Array<string>} departments
   */
  function fillEmployeeDepartments(departments) {
    var options = ['<option value="">Select department</option>']
      .concat(departments.map(function (department) {
        return '<option value="' + department + '">' + department + '</option>';
      }))
      .join('');

    $('#department').html(options);
  }

  /**
   * Returns the current employee form data.
   * @returns {Object}
   */
  function getEmployeeFormData() {
    return {
      id: $('#employeeId').val(),
      firstName: $('#firstName').val().trim(),
      lastName: $('#lastName').val().trim(),
      email: $('#email').val().trim(),
      phone: $('#phone').val().trim(),
      department: $('#department').val(),
      designation: $('#designation').val().trim(),
      salary: $('#salary').val().trim(),
      joinDate: $('#joinDate').val(),
      status: $('#status').val(),
    };
  }

  /**
   * Clears the employee form and resets its labels.
   */
  function clearEmployeeForm() {
    $('#employeeForm')[0].reset();
    $('#employeeId').val('');
    $('#employeeModalLabel').text('Add Employee');
    $('#employeeSubmitBtn').text('Add Employee');
    clearInlineErrors('#employeeForm');
  }

  /**
   * Populates the employee form for add or edit.
   * @param {Object|null} employee
   */
  function populateEmployeeForm(employee) {
    clearEmployeeForm();

    if (!employee) {
      return;
    }

    $('#employeeId').val(employee.id);
    $('#firstName').val(employee.firstName);
    $('#lastName').val(employee.lastName);
    $('#email').val(employee.email);
    $('#phone').val(employee.phone);
    $('#department').val(employee.department);
    $('#designation').val(employee.designation);
    $('#salary').val(employee.salary);
    $('#joinDate').val(employee.joinDate);
    $('#status').val(employee.status);
    $('#employeeModalLabel').text('Edit Employee');
    $('#employeeSubmitBtn').text('Update Employee');
  }

  /**
   * Renders the employee detail view modal.
   * @param {Object} employee
   */
  function renderViewEmployee(employee) {
    var details = [
      { label: 'Employee ID', value: '#' + employee.id },
      { label: 'Full Name', value: employee.firstName + ' ' + employee.lastName },
      { label: 'Work Email', value: employee.email },
      { label: 'Phone', value: employee.phone },
      { label: 'Department', value: '<span class="department-badge ' + departmentClass(employee.department) + '">' + employee.department + '</span>' },
      { label: 'Designation', value: employee.designation },
      { label: 'Salary', value: formatCurrency(employee.salary) },
      { label: 'Join Date', value: formatDate(employee.joinDate) },
      { label: 'Status', value: '<span class="status-badge ' + statusClass(employee.status) + '">' + employee.status + '</span>' },
    ];

    var markup = details.map(function (detail) {
      return ''
        + '<div class="detail-card">'
        + '  <span class="detail-label">' + detail.label + '</span>'
        + '  <div class="detail-value">' + detail.value + '</div>'
        + '</div>';
    }).join('');

    $('#viewEmployeeBody').html('<div class="employee-detail-grid">' + markup + '</div>');
  }

  /**
   * Sets the delete confirmation message.
   * @param {Object} employee
   */
  function setDeleteTarget(employee) {
    $('#confirmDeleteBtn').attr('data-id', employee.id);
    $('#deleteEmployeeText').text(employee.firstName + ' ' + employee.lastName + ' (' + employee.department + ') will be removed permanently from the in-memory store.');
  }

  /**
   * Shows field-level validation messages inside a form.
   * @param {string} formSelector
   * @param {Object} errors
   */
  function showInlineErrors(formSelector, errors) {
    clearInlineErrors(formSelector);
    Object.keys(errors).forEach(function (field) {
      var $field = $(formSelector + ' [name="' + field + '"]');
      var $error = $(formSelector + ' [data-error-for="' + field + '"]');
      if ($field.length) {
        $field.addClass('is-invalid');
      }
      $error.text(errors[field]);
    });
  }

  /**
   * Clears all validation messages inside a form.
   * @param {string} formSelector
   */
  function clearInlineErrors(formSelector) {
    $(formSelector + ' .is-invalid').removeClass('is-invalid');
    $(formSelector + ' [data-error-for]').text('');
  }

  /**
   * Clears the validation state for a single field.
   * @param {string} formSelector
   * @param {string} fieldName
   */
  function clearFieldError(formSelector, fieldName) {
    $(formSelector + ' [name="' + fieldName + '"]').removeClass('is-invalid');
    $(formSelector + ' [data-error-for="' + fieldName + '"]').text('');
  }

  /**
   * Displays a Bootstrap toast notification.
   * @param {string} message
   * @param {string} type
   */
  function showToast(message, type) {
    var toneMap = {
      success: 'success',
      info: 'info',
      warning: 'warning',
      danger: 'danger',
    };
    var tone = toneMap[type] || 'success';
    var id = 'toast-' + Date.now();
    var markup = ''
      + '<div id="' + id + '" class="toast align-items-center text-bg-' + tone + ' border-0" role="status" aria-live="polite" aria-atomic="true">'
      + '  <div class="d-flex">'
      + '    <div class="toast-body">' + message + '</div>'
      + '    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>'
      + '  </div>'
      + '</div>';

    $('#toastContainer').append(markup);

    if (bootstrap && bootstrap.Toast) {
      var toastElement = document.getElementById(id);
      var toast = new bootstrap.Toast(toastElement, { delay: 2800 });
      toastElement.addEventListener('hidden.bs.toast', function () {
        $(toastElement).remove();
      });
      toast.show();
    }
  }

  /**
   * Shows one of the configured Bootstrap modals.
   * @param {string} type
   */
  function showModal(type) {
    var selectorMap = {
      employee: '#employeeModal',
      view: '#viewEmployeeModal',
      delete: '#deleteEmployeeModal',
    };
    var modal = getModalInstance(selectorMap[type]);
    if (modal) {
      modal.show();
    }
  }

  /**
   * Hides one of the configured Bootstrap modals.
   * @param {string} type
   */
  function hideModal(type) {
    var selectorMap = {
      employee: '#employeeModal',
      view: '#viewEmployeeModal',
      delete: '#deleteEmployeeModal',
    };
    var modal = getModalInstance(selectorMap[type]);
    if (modal) {
      modal.hide();
    }
  }

  return {
    showAuthMode: showAuthMode,
    showAppShell: showAppShell,
    showMainView: showMainView,
    renderCurrentUser: renderCurrentUser,
    renderDashboardCards: renderDashboardCards,
    renderDepartmentBreakdown: renderDepartmentBreakdown,
    renderRecentEmployees: renderRecentEmployees,
    showEmployeeTableLoading: showEmployeeTableLoading,
    renderEmployeeTable: renderEmployeeTable,
    fillDepartmentFilter: fillDepartmentFilter,
    fillEmployeeDepartments: fillEmployeeDepartments,
    getEmployeeFormData: getEmployeeFormData,
    clearEmployeeForm: clearEmployeeForm,
    populateEmployeeForm: populateEmployeeForm,
    renderViewEmployee: renderViewEmployee,
    setDeleteTarget: setDeleteTarget,
    showInlineErrors: showInlineErrors,
    clearInlineErrors: clearInlineErrors,
    clearFieldError: clearFieldError,
    showToast: showToast,
    showModal: showModal,
    hideModal: hideModal,
  };
});
