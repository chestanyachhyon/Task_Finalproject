describe('signin test', () => {
  beforeEach(() => {
    cy.visit('http://localhost:5173/login')
  })

  // Test 1: valid credentials → dashboard
  it('passes — sign in and go to dashboard', () => {
    cy.get('input[name="email"]').clear().type('demo@taskhub.local')
    cy.get('input[name="password"]').clear().type('demo1234')
    cy.get('[data-testid="login-submit"]').click()
    cy.url().should('include', '/dashboard')
    cy.contains('Welcome').should('be.visible')
  })

  // Test 2: wrong password → stay on login and show error
  it('failed login — shows error and stays on login page', () => {
    cy.get('input[name="email"]').clear().type('demo@taskhub.local')
    cy.get('input[name="password"]').clear().type('demo12345')
    cy.get('[data-testid="login-submit"]').click()
    cy.url().should('include', '/login')
    cy.get('[data-testid="login-error"]').should('be.visible')
    cy.get('[data-testid="login-error"]').should('contain.text', 'Invalid credentials')
  })
})
