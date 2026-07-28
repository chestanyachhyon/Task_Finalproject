describe('manage projects', () => {
  beforeEach(() => {
    cy.clearAuth()
    cy.loginAsOrgUser()
    cy.visit('/projects')
  })

  it('create project', () => {
    const key = `CY${Date.now().toString().slice(-6)}`
    const name = `Cypress Project ${key}`

    cy.get('[data-testid="new-project-button"]').click()
    cy.get('[data-testid="project-key-input"]').clear().type(key)
    cy.get('[data-testid="project-name-input"]').clear().type(name)
    cy.get('[data-testid="create-project-submit"]').click()

    cy.contains(name).should('be.visible')
  })

  it('open project', () => {
    cy.openOrCreateProject()
    cy.get('[data-testid="new-task-button"]').should('be.visible')
  })
})
