/* global jQuery */
console.log("APP JS RUNNING");
(function (root, $) {
  if (!$) {
	throw new Error('jQuery is required to bootstrap the application.');
  }

  var PrismApp = root.PrismApp || {};
  var authService = PrismApp.authService;
  var employeeService = PrismApp.employeeService;
  var validationService = PrismApp.validationService;
  var dashboardService = PrismApp.dashboardService;
  var uiService = PrismApp.uiService;
  var appConfig = PrismApp.appConfig || {};

  var state = {
	search: '',
	department: 'All Departments',
	status: 'All',
	sortField: 'name',
	sortDirection: 'asc',
	renderTimer: null,
  };

  function serializeForm($form) {
	return $form.serializeArray().reduce(function (values, field) {
	  values[field.name] = field.value;
	  return values;
	}, {});
  }

  function renderDashboard() {
	uiService.renderDashboardCards(dashboardService.getSummary());
	uiService.renderDepartmentBreakdown(dashboardService.getDepartmentBreakdown());
	uiService.renderRecentEmployees(dashboardService.getRecentEmployees(5));
  }

  function resetListState() {
	state.search = '';
	state.department = 'All Departments';
	state.status = 'All';
	state.sortField = 'name';
	state.sortDirection = 'asc';
	$('#searchInput').val('');
	$('input[name="statusFilter"][value="All"]').prop('checked', true);
	$('#sortField').val('name');
	$('#sortDirection').html('<option value="asc">A-Z</option><option value="desc">Z-A</option>').val('asc');
  }

  function refreshDepartmentFilter() {
	var previous = state.department;
	var departments = employeeService.getUniqueDepartments();
	uiService.fillDepartmentFilter(departments);
	$('#departmentFilter').val(departments.indexOf(previous) === -1 ? 'All Departments' : previous);
	state.department = $('#departmentFilter').val();
  }

  function renderEmployees(immediate) {
	var filtered = employeeService.applyFilters(state.search, state.department, state.status);
	var sorted = employeeService.sortBy(state.sortField, state.sortDirection, filtered);

	clearTimeout(state.renderTimer);

	if (immediate) {
	  uiService.renderEmployeeTable(sorted);
	  return;
	}

	uiService.showEmployeeTableLoading();
	state.renderTimer = setTimeout(function () {
	  uiService.renderEmployeeTable(sorted);
	}, 90);
  }

  function refreshApp(immediate) {
	refreshDepartmentFilter();
	renderDashboard();
	renderEmployees(immediate);
  }

  function showAuthenticatedShell(user) {
	resetListState();
	uiService.showAppShell(true);
	uiService.renderCurrentUser(user);
	uiService.showMainView('dashboard');
	refreshApp(true);
  }

  function showLoginScreen() {
	uiService.showAppShell(false);
	uiService.showAuthMode('login');
	toggleHeaders('login');
	uiService.clearInlineErrors('#loginForm');
	uiService.clearInlineErrors('#signupForm');
  }

  function handleLoginSubmit(event) {
	event.preventDefault();
	console.log("LOGIN FUNCTION CALLED");
	
	var formData = serializeForm($('#loginForm'));
	var errors = validationService.validateAuthForm(formData, 'login');

	if (Object.keys(errors).length) {
	  uiService.showInlineErrors('#loginForm', errors);
	  return;
	}

	try {
		console.log("Trying login...");
	  var user = authService.login(formData.username, formData.password);
	  console.log("LOGIN SUCCESS");
	  uiService.showToast('Login successful. Redirecting to dashboard...', 'success');
	  showAuthenticatedShell(user);
	} catch (error) {
		console.log("LOGIN FAILED",error);
	  uiService.showInlineErrors('#loginForm', {
		credentials: error.message,
	  });
	}
  }

  function handleSignupSubmit(event) {
  event.preventDefault();

  var formData = serializeForm($('#signupForm'));
  var errors = validationService.validateAuthForm(formData, 'signup');

  if (Object.keys(errors).length) {
    uiService.showInlineErrors('#signupForm', errors);
    return;
  }
try {
    authService.signup(formData.username, formData.password);

    uiService.showToast('Account created successfully!', 'success');

    // Redirect to login
    $('#signupForm').addClass('d-none');
    $('#loginForm').removeClass('d-none');
    $('#signupHeader').addClass('d-none');
    $('#loginHeader').removeClass('d-none');

    $('#signupForm')[0].reset();

  } catch (error) {
    uiService.showInlineErrors('#signupForm', {
      username: error.message,
    });
  }
}

  function openEmployeeModal(employee) {
	uiService.populateEmployeeForm(employee || null);
	uiService.showModal('employee');
  }

  function handleEmployeeSubmit(event) {
	event.preventDefault();
	var formData = uiService.getEmployeeFormData();
	var errors = validationService.validateEmployeeForm(formData);

	if (Object.keys(errors).length) {
	  uiService.showInlineErrors('#employeeForm', errors);
	  return;
	}

	if (formData.id) {
	  employeeService.update(formData.id, formData);
	  uiService.showToast('Employee updated successfully.', 'info');
	} else {
	  employeeService.add(formData);
	  uiService.showToast('Employee added successfully.', 'success');
	}

	uiService.hideModal('employee');
	refreshApp(true);
  }

  function handleTableAction(event) {
	var $button = $(event.currentTarget);
	var action = $button.data('action');
	var employeeId = $button.data('id');
	var employee = employeeService.getById(employeeId);

	if (!employee) {
	  return;
	}

	if (action === 'view') {
	  uiService.renderViewEmployee(employee);
	  uiService.showModal('view');
	  return;
	}

	if (action === 'edit') {
	  openEmployeeModal(employee);
	  return;
	}

	uiService.setDeleteTarget(employee);
	uiService.showModal('delete');
  }

  function handleDeleteConfirm() {
	var employeeId = $('#confirmDeleteBtn').attr('data-id');
	var removed = employeeService.remove(employeeId);

	if (!removed) {
	  return;
	}

	uiService.hideModal('delete');
	uiService.showToast('Employee deleted successfully.', 'danger');
	refreshApp(true);
  }

  function handleViewChange(view) {
	if (!authService.isLoggedIn()) {
	  showLoginScreen();
	  return;
	}

	uiService.showMainView(view);
	if (view === 'employees') {
	  renderEmployees(false);
	}
  }
function toggleHeaders(mode) {
  if (mode === 'login') {
    $('#loginHeader').removeClass('d-none');
    $('#signupHeader').addClass('d-none');
  } else {
    $('#loginHeader').addClass('d-none');
    $('#signupHeader').removeClass('d-none');
  }
}

  function bindEvents() {
	console.log("binding login event");
	$('#loginForm').on('submit',handleLoginSubmit);
	
	$('#signupForm').on('submit', handleSignupSubmit);
	$('#employeeForm').on('submit', handleEmployeeSubmit);
	$('#logoutBtn').on('click', function () {
	  authService.logout();
	  showLoginScreen();
	  uiService.showToast('You have been logged out.', 'warning');
	});

	$(document).on('click', '[data-auth-mode]', function (e) {
  e.preventDefault();

  var mode = $(this).data('auth-mode');

  if (mode === 'signup') {
    $('#loginForm').addClass('d-none');
    $('#signupForm').removeClass('d-none');
    $('#loginHeader').addClass('d-none');
    $('#signupHeader').removeClass('d-none');
  } else {
    $('#signupForm').addClass('d-none');
    $('#loginForm').removeClass('d-none');
    $('#signupHeader').addClass('d-none');
    $('#loginHeader').removeClass('d-none');
  }

  // clear old errors
  uiService.clearInlineErrors('#loginForm');
  uiService.clearInlineErrors('#signupForm');
});

	$(document).on('input change', 'form [name]', function () {
	  var $field = $(this);
	  var formSelector = '#' + $field.closest('form').attr('id');
	  var fieldName = $field.attr('name');
	  uiService.clearFieldError(formSelector, fieldName);
	  if (formSelector === '#loginForm') {
		uiService.clearFieldError(formSelector, 'credentials');
	  }
	});

	$('[data-view]').on('click', function (event) {
	  event.preventDefault();
	  handleViewChange($(this).data('view'));
	});

	$('#openAddEmployeeBtn, #secondaryAddEmployeeBtn').on('click', function () {
	  openEmployeeModal(null);
	});

	$('#searchInput').on('input', function () {
	  state.search = $(this).val().trim();
	  renderEmployees(false);
	});

	$('#departmentFilter').on('change', function () {
	  state.department = $(this).val();
	  renderEmployees(false);
	});

	$('input[name="statusFilter"]').on('change', function () {
	  state.status = $('input[name="statusFilter"]:checked').val();
	  renderEmployees(false);
	});

	$('#sortField').on('change', function () {
	  state.sortField = $(this).val();
	  var directionLabels = {
		name: ['A-Z', 'Z-A'],
		salary: ['Low-High', 'High-Low'],
		joinDate: ['Old-New', 'New-Old'],
	  };
	  var labels = directionLabels[state.sortField] || ['Asc', 'Desc'];
	  $('#sortDirection option[value="asc"]').text(labels[0]);
	  $('#sortDirection option[value="desc"]').text(labels[1]);
	  renderEmployees(false);
	});

	$('#sortDirection').on('change', function () {
	  state.sortDirection = $(this).val();
	  renderEmployees(false);
	});

	$(document).on('click', '[data-action]', handleTableAction);
	$('#confirmDeleteBtn').on('click', handleDeleteConfirm);
  }

  $(function () {
	uiService.fillEmployeeDepartments(appConfig.departments || employeeService.getUniqueDepartments());
	refreshDepartmentFilter();
	bindEvents();
	

	$('#sortField').trigger('change');

	if (authService.isLoggedIn()) {
	  showAuthenticatedShell(authService.getCurrentUser());
	  return;
	}

	showLoginScreen();
  });
})(globalThis, jQuery);



