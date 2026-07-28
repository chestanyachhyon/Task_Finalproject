describe('visit landing page', () => {
  beforeEach(() => {
    cy.clearAuth()
    cy.visit('/')
  })

  it('visit landing page', () => {
    cy.contains(/TaskHub/i).should('be.visible')
    cy.get('[data-testid="get-started"]').should('be.visible')
  })

  it('open get started from landing', () => {
    cy.get('[data-testid="get-started"]').click()
    cy.url().should('include', '/login')
    cy.url().should('include', 'mode=register')
  })

  it('open sign in from landing footer', () => {
    cy.contains('a', 'Sign in').click()
    cy.url().should('include', '/login')
  })

  it('toggle theme on landing', () => {
    cy.get('[data-testid="theme-toggle"]').click()
    cy.get('[data-testid="theme-toggle"]').should('be.visible')
  })
})
