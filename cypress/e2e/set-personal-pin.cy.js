describe('set personal pin', () => {
  beforeEach(() => {
    cy.clearAuth()
    cy.registerPersonalViaApi()
    cy.visit('/personal')
  })

  it('set personal pin', () => {
    cy.get('[data-testid="pin-input"]').type('1234')
    cy.get('[data-testid="pin-confirm-input"]').type('1234')
    cy.get('[data-testid="set-pin-submit"]').click()
    cy.contains('Personal Hub', { timeout: 10000 }).should('be.visible')
  })
})
