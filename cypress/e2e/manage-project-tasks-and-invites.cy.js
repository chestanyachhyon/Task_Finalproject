describe('manage project tasks and invites', () => {
  beforeEach(() => {
    cy.clearAuth()
    cy.loginAsOrgUser()
    cy.openOrCreateProject()
  })

  it('create task', () => {
    const title = `Cypress task ${Date.now()}`
    cy.get('[data-testid="new-task-button"]').click()
    cy.get('[data-testid="task-title-input"]').clear().type(title)
    cy.get('[data-testid="save-task-button"]').click()
    cy.contains(title).should('be.visible')
  })

  it('invite project member', () => {
    const email = `invitee.${Date.now()}@example.com`
    cy.get('[data-testid="invite-email-input"]').clear().type(email)
    cy.get('[data-testid="send-invite-button"]').click()
    cy.contains(email, { timeout: 15000 }).should('be.visible')
  })

  it('send chat message', () => {
    const message = `Cypress chat ${Date.now()}`
    cy.get('[data-testid="chat-input"]').clear().type(message)
    cy.get('[data-testid="chat-send"]').click()
    cy.contains(message).should('be.visible')
  })
})
