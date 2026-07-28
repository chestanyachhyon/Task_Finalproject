describe('sign out', () => {
  beforeEach(() => {
    cy.clearAuth()
    cy.loginAsOrgUser()
    cy.visit('/dashboard')
  })

  it('sign out from app', () => {
    cy.get('[data-testid="sign-out"]').should('be.visible').click()
    cy.url().should('include', '/login')
    cy.visit('/dashboard')
    cy.url().should('include', '/login')
  })
})
