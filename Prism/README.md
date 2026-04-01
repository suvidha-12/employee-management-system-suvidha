# Prism Employee Management System

A browser-based Employee Management System built from the project requirements PDF using plain HTML, CSS, Bootstrap 5, jQuery, and modular JavaScript service files.

## Default admin
- Username: `admin`
- Password: `admin123`

## Features
- Admin signup and login with in-memory session state
- Dashboard KPI cards, department breakdown, and recent employees
- Employee list with search, department filter, status filter, and sorting
- Add, view, edit, and delete employee flows using Bootstrap modals
- Modular service architecture with Jest unit tests for core business services

## Run the app
Open `index.html` directly in a browser, or use the dev server:

```bash
npm install
npm start
```

## Run the tests
```bash
npm test
```

## Build a distributable copy
```bash
npm run build
```

## Project structure
- `index.html` — all application views and modals
- `css/style.css` — custom application styling
- `js/data.js` — seeded admin and employee data
- `js/storageService.js` — in-memory data access layer
- `js/authService.js` — signup/login/logout/session logic
- `js/employeeService.js` — CRUD, search, filter, and sort logic
- `js/validationService.js` — auth and employee form validation
- `js/dashboardService.js` — dashboard summaries and aggregates
- `js/uiService.js` — DOM rendering and UI feedback
- `js/app.js` — event orchestration and app bootstrap
- `tests/` — Jest coverage for auth, employee, and dashboard services

