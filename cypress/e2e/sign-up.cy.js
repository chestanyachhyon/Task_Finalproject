describe('sign up', () => {
  beforeEach(() => {
    cy.clearAuth()
    cy.visit('/login')
    cy.get('[data-testid="switch-to-sign-up"]').click()
  })

  it('sign up as personal user', () => {
    const stamp = Date.now()
    const email = `cypress.personal.${stamp}@taskhub.local`
    const password = 'test1234'

    cy.get('[data-testid="account-type-personal"]').click()
    cy.get('[data-testid="register-name"]').clear().type('Cypress Personal')
    cy.get('input[name="email"]').clear().type(email)
    cy.get('input[name="password"]').clear().type(password, { log: false })
    cy.get('input[name="confirmPassword"]').clear().type(password, { log: false })
    cy.get('[data-testid="agree-terms"]').check({ force: true })
    cy.get('[data-testid="login-submit"]').click()

    cy.url().should('include', '/personal')
    cy.contains('Personal Tasks').should('be.visible')
  })

  it('reject sign up when passwords do not match', () => {
    cy.get('[data-testid="account-type-personal"]').click()
    cy.get('[data-testid="register-name"]').clear().type('Mismatch User')
    cy.get('input[name="email"]').clear().type(`mismatch.${Date.now()}@taskhub.local`)
    cy.get('input[name="password"]').clear().type('test1234', { log: false })
    cy.get('input[name="confirmPassword"]').clear().type('different', { log: false })
    cy.get('[data-testid="agree-terms"]').check({ force: true })
    cy.get('[data-testid="login-submit"]').click()

    cy.url().should('include', '/login')
    cy.get('[data-testid="login-error"]').should('contain.text', 'Passwords do not match')
  })

  it('reject sign up without agreeing to terms', () => {
    cy.get('[data-testid="account-type-personal"]').click()
    cy.get('[data-testid="register-name"]').clear().type('No Terms User')
    cy.get('input[name="email"]').clear().type(`noterms.${Date.now()}@taskhub.local`)
    cy.get('input[name="password"]').clear().type('test1234', { log: false })
    cy.get('input[name="confirmPassword"]').clear().type('test1234', { log: false })
    cy.get('[data-testid="login-submit"]').click()

    cy.url().should('include', '/login')
    cy.get('[data-testid="login-error"]').should('contain.text', 'Terms')
  })

  it('require organization code for team sign up', () => {
    cy.get('[data-testid="account-type-organization"]').click()
    cy.get('[data-testid="organization-code"]').should('be.visible')
    cy.get('[data-testid="register-name"]').clear().type('Org User')
    cy.get('input[name="email"]').clear().type(`org.${Date.now()}@taskhub.local`)
    cy.get('input[name="password"]').clear().type('test1234', { log: false })
    cy.get('input[name="confirmPassword"]').clear().type('test1234', { log: false })
    cy.get('[data-testid="agree-terms"]').check({ force: true })
    cy.get('[data-testid="login-submit"]').click()
    // Browser required validation blocks submit when org code is empty
    cy.get('[data-testid="organization-code"]:invalid').should('exist')
    cy.url().should('include', '/login')
  })
})
