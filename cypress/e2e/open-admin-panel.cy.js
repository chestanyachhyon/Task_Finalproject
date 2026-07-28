const { ADMIN_EMAIL, ADMIN_PASSWORD } = require('../support/credentials')

describe('open admin panel', () => {
  beforeEach(() => {
    cy.clearAuth()
    cy.loginAsAdmin()
    cy.visit('/admin')
  })

  it('open admin panel', () => {
    cy.url().should('include', '/admin')
    cy.contains('Admin Panel').should('be.visible')
  })

  it('sign in as admin from login form', () => {
    cy.clearAuth()
    cy.visit('/login')
    cy.fillSignIn(ADMIN_EMAIL, ADMIN_PASSWORD)
    cy.get('[data-testid="login-submit"]').click()
    cy.get('[data-testid="nav-admin"]').click()
    cy.url().should('include', '/admin')
    cy.contains('Admin Panel').should('be.visible')
  })
})
