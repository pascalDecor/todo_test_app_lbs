Cypress.Commands.add('clearStorage', () => {
  cy.window().then((win) => {
    win.localStorage.clear();
  });
});

Cypress.Commands.add('createUser', (userData = {}) => {
  const defaultUser = {
    id: '123',
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123'
  };
  
  const user = { ...defaultUser, ...userData };
  
  cy.window().then((win) => {
    const users = JSON.parse(win.localStorage.getItem('todoapp_users') || '[]');
    users.push(user);
    win.localStorage.setItem('todoapp_users', JSON.stringify(users));
  });
  
  return cy.wrap(user);
});

Cypress.Commands.add('loginUser', (email = 'test@example.com', password = 'password123') => {
  cy.get('#login-email').type(email);
  cy.get('#login-password').type(password);
  cy.get('#login-form button[type="submit"]').click();
});