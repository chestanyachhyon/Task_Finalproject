/** Shared credentials for e2e specs (seeded by backend DataSeeder). */
module.exports = {
  API_URL: 'http://localhost:8084/api',
  // Admin is used for organization flows — stable and not reset by forgot-password tests.
  ORG_EMAIL: 'admin@taskhub.local',
  ORG_PASSWORD: 'admin1234',
  ADMIN_EMAIL: 'admin@taskhub.local',
  ADMIN_PASSWORD: 'admin1234',
}
