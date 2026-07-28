const { API_URL, ORG_EMAIL, ORG_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD } = require('./credentials')

Cypress.Commands.add('clearAuth', () => {
  cy.visit('/login')
  cy.clearAllCookies()
  cy.clearAllLocalStorage()
  cy.clearAllSessionStorage()
})

Cypress.Commands.add('loginViaApi', (email, password) => {
  cy.visit('/login')
  cy.request('POST', `${API_URL}/auth/login`, { email, password }).then((resp) => {
    expect(resp.status).to.eq(200)
    window.localStorage.setItem('th_token', resp.body.token)
    window.localStorage.setItem('th_user', JSON.stringify(resp.body.user))
  })
})

Cypress.Commands.add('loginAsOrgUser', () => {
  cy.loginViaApi(ORG_EMAIL, ORG_PASSWORD)
})

Cypress.Commands.add('loginAsAdmin', () => {
  cy.loginViaApi(ADMIN_EMAIL, ADMIN_PASSWORD)
})

Cypress.Commands.add('fillSignIn', (email, password) => {
  cy.get('input[name="email"]').clear().type(email)
  cy.get('input[name="password"]').clear().type(password, { log: false })
})

/** Create a fresh personal account via API and store the session. */
Cypress.Commands.add('registerPersonalViaApi', (overrides = {}) => {
  const stamp = Date.now()
  const user = {
    email: overrides.email || `cypress.user.${stamp}@taskhub.local`,
    password: overrides.password || 'test1234',
    name: overrides.name || 'Cypress User',
    accountType: 'PERSONAL',
  }
  cy.visit('/login')
  cy.request('POST', `${API_URL}/auth/register`, user).then((resp) => {
    expect(resp.status).to.eq(200)
    window.localStorage.setItem('th_token', resp.body.token)
    window.localStorage.setItem('th_user', JSON.stringify(resp.body.user))
  })
  return cy.wrap(user)
})

/** Open the first project on /projects, creating one if the list is empty. */
Cypress.Commands.add('openOrCreateProject', () => {
  cy.visit('/projects')
  cy.contains('h1, h2', 'Projects').should('be.visible')
  cy.get('body').then(($body) => {
    if ($body.find('a[href*="/projects/"]').length > 0) {
      cy.get('a[href*="/projects/"]').first().click()
    } else {
      const key = `CY${Date.now().toString().slice(-6)}`
      cy.get('[data-testid="new-project-button"]').click()
      cy.get('[data-testid="project-key-input"]').clear().type(key)
      cy.get('[data-testid="project-name-input"]').clear().type(`Cypress Project ${key}`)
      cy.get('[data-testid="create-project-submit"]').click()
      cy.contains(`Cypress Project ${key}`).click()
    }
  })
  cy.url().should('match', /\/projects\/\d+/)
})
