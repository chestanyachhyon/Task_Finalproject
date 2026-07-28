const { ORG_EMAIL, ORG_PASSWORD } = require('../support/credentials')

describe('sign in', () => {
  beforeEach(() => {
    cy.clearAuth()
    cy.visit('/login')
  })

  it('sign in with valid credentials', () => {
    cy.fillSignIn(ORG_EMAIL, ORG_PASSWORD)
    cy.get('[data-testid="login-submit"]').click()
    cy.url().should('include', '/dashboard')
    cy.contains('Dashboard').should('be.visible')
  })

  it('sign in with invalid credentials', () => {
    cy.fillSignIn(ORG_EMAIL, 'wrong-password-999')
    cy.get('[data-testid="login-submit"]').click()
    cy.url().should('include', '/login')
    cy.get('[data-testid="login-error"]').should('be.visible')
  })

  it('switch to sign up form', () => {
    cy.get('[data-testid="switch-to-sign-up"]').click()
    cy.contains('Sign Up').should('be.visible')
    cy.get('[data-testid="account-type-personal"]').should('be.visible')
  })

  it('open forgot password from sign in', () => {
    cy.contains('a', 'Forgot password?').click()
    cy.url().should('include', '/forgot-password')
    cy.contains('Forgot password').should('be.visible')
  })
})
