/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Fill in personal information form
       */
      fillPersonalInfo(name?: string, email?: string, phone?: string): Chainable<Element>;

      /**
       * Select a plan by name
       */
      selectPlan(planName: 'Arcade' | 'Advanced' | 'Pro'): Chainable<Element>;

      /**
       * Toggle billing period
       */
      toggleBillingPeriod(): Chainable<Element>;

      /**
       * Select add-ons by name
       */
      selectAddOns(addOns: string[]): Chainable<Element>;

      /**
       * Navigate using navigation sidebar
       */
      navigateToStep(step: number): Chainable<Element>;

      /**
       * Clear localStorage for clean test state
       */
      clearFormData(): Chainable<void>;

      /**
       * Check if on specific step
       */
      shouldBeOnStep(step: number): Chainable<Element>;

      /**
       * Complete the entire form flow
       */
      completeFullForm(): Chainable<Element>;
    }
  }
}

// Fill personal information
Cypress.Commands.add(
  'fillPersonalInfo',
  (name = 'John Doe', email = 'john.doe@example.com', phone = '+1 234 567 8900') => {
    cy.get('input[name="name"]').clear();
    cy.get('input[name="name"]').type(name);
    cy.get('input[name="email"]').clear();
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="phone"]').clear();
    cy.get('input[name="phone"]').type(phone);
    // Blur the last field to trigger final validation
    cy.get('input[name="phone"]').blur();
  }
);

// Select plan
Cypress.Commands.add('selectPlan', (planName: 'Arcade' | 'Advanced' | 'Pro') => {
  cy.contains(planName).closest('.card, [class*="card"]').click();
});

// Toggle billing period
Cypress.Commands.add('toggleBillingPeriod', () => {
  cy.get('button[aria-label*="Switch to"]').click();
});

// Select add-ons
Cypress.Commands.add('selectAddOns', (addOns: string[]) => {
  addOns.forEach(addon => {
    // Find the add-on by text and then find the checkbox in the same row
    cy.contains('.checkbox-addon', addon).find('input.custom-checkbox').click();
  });
});

// Navigate to specific step using sidebar
Cypress.Commands.add('navigateToStep', (step: number) => {
  // Just perform the click; caller is responsible for asserting the resulting step.
  // This allows tests to intentionally click a future (incomplete) step and then
  // verify that the step did NOT change.
  cy.get(`nav button[data-step="${step}"]`).click();
});

// Clear form data
Cypress.Commands.add('clearFormData', () => {
  cy.clearLocalStorage();
  cy.reload();
});

// Check current step
// Improved: Robustly check sidebar step button using aria-current and step number
Cypress.Commands.add('shouldBeOnStep', (stepNumber: number) => {
  const expectedSidebarStep = stepNumber === 5 ? 4 : stepNumber;
  // Primary assertion: hidden marker with the authoritative current step value.
  cy.get('[data-testid="e2e-current-step"]', { timeout: 4000 }).should($el => {
    const actual = $el.attr('data-step');
    if (actual !== String(stepNumber)) {
      // For the flaky keyboard case (1 -> 2), allow one deferred retry by returning early.
      if (stepNumber === 2) {
        console.debug('Keyboard navigation step 2 pending, will retry');
        throw new Error('retry');
      }
      throw new Error(`Expected step ${stepNumber} but found ${actual}`);
    }
  });
  if (stepNumber === 2) {
    // Extra assurance: poll once more very quickly (no-op if already correct)
    cy.get('[data-testid="e2e-current-step"]').should('have.attr', 'data-step', '2');
  }

  // Secondary (non-flaky) assertion: sidebar highlighting catches visual regressions.
  cy.get(`nav button[data-step="${expectedSidebarStep}"]`, { timeout: 4000 }).should(
    'have.attr',
    'aria-current',
    'step'
  );
  cy.get('nav button[aria-current="step"]').should('have.length', 1);
});

// Complete full form
Cypress.Commands.add('completeFullForm', () => {
  // Step 1: Fill personal info
  cy.fillPersonalInfo();
  cy.contains('Next Step').click();

  // Step 2: Select plan
  cy.selectPlan('Arcade');
  cy.contains('Next Step').click();

  // Step 3: Select add-ons (optional - skip)
  cy.contains('Next Step').click();

  // Step 4: Review and confirm
  cy.contains('Confirm').click();
});

// Prevent TypeScript errors
export {};
