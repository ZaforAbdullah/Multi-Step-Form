// cypress/support/e2e.ts

import './commands';

// Hide fetch/XHR requests from command log for cleaner output
Cypress.on('window:before:load', win => {
  const originalFetch = win.fetch;
  win.fetch = function (...args) {
    return originalFetch.apply(this, args);
  };
});

// Custom configuration
Cypress.config('defaultCommandTimeout', 10000);
Cypress.config('requestTimeout', 10000);
Cypress.config('responseTimeout', 10000);

// Disable uncaught exception handling for cleaner test runs
Cypress.on('uncaught:exception', (err, _runnable) => {
  // returning false here prevents Cypress from failing the test
  if (err.message.includes('Non-Error promise rejection captured')) {
    return false;
  }
  // Let other errors fail the test
  return true;
});
