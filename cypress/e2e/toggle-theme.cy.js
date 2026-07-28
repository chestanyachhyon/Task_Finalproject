describe('toggle theme', () => {
  beforeEach(() => {
    cy.clearAuth()
    cy.loginAsOrgUser()
    cy.visit('/dashboard')
  })

  it('toggle theme in app header', () => {
    cy.get('[data-testid="theme-toggle"]').first().should('be.visible').click()
    cy.get('[data-testid="theme-toggle"]').first().should('be.visible').click()
  })
})
