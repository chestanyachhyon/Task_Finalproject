describe('navigate app sections', () => {
  beforeEach(() => {
    cy.clearAuth()
    cy.loginAsOrgUser()
    cy.visit('/dashboard')
    cy.contains('Dashboard').should('be.visible')
  })

  it('navigate to dashboard', () => {
    cy.get('[data-testid="nav-dashboard"]').should('be.visible').click()
    cy.url().should('include', '/dashboard')
    cy.contains('Dashboard').should('be.visible')
  })

  it('navigate to projects', () => {
    cy.get('[data-testid="nav-projects"]').should('be.visible').click()
    cy.url().should('include', '/projects')
    cy.contains('Projects').should('be.visible')
  })

  it('navigate to personal hub', () => {
    cy.get('[data-testid="nav-personal"]').should('be.visible').click()
    cy.url().should('include', '/personal')
    cy.contains('Personal Tasks').should('be.visible')
  })

  it('navigate to calendar', () => {
    cy.get('[data-testid="nav-calendar"]').should('be.visible').click()
    cy.url().should('include', '/calendar')
    cy.contains('Calendar').should('be.visible')
  })

  it('navigate to notifications', () => {
    cy.get('[data-testid="nav-notifications"]').should('be.visible').click()
    cy.url().should('include', '/notifications')
    cy.contains('Notifications').should('be.visible')
  })

  it('navigate to settings', () => {
    cy.get('[data-testid="nav-profile"]').should('be.visible').click()
    cy.url().should('include', '/profile')
    cy.contains(/Settings|Profile/i).should('be.visible')
  })

  it('navigate to invites', () => {
    cy.visit('/invites')
    cy.url().should('include', '/invites')
    cy.contains(/invite/i).should('be.visible')
  })
})
