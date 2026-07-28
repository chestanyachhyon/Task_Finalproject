describe('request forgot password', () => {
  beforeEach(() => {
    cy.clearAuth()
    cy.visit('/forgot-password')
  })

  it('request forgot password', () => {
    // Use an unregistered email so seeded accounts keep their passwords
    cy.get('input[name="email"]').clear().type('not-registered.cypress@example.com')
    cy.get('[data-testid="forgot-password-submit"]').click()
    cy.get('[data-testid="forgot-password-message"]').should('be.visible')
  })

  it('return to sign in from forgot password', () => {
    cy.contains('a', 'Back to sign in').click()
    cy.url().should('include', '/login')
  })
})
