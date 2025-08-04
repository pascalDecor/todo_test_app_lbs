describe('Validation du formulaire de login', () => {
  beforeEach(() => {
    cy.clearStorage();
    cy.visit('index.html');
  });

  it('affiche le formulaire de login par défaut', () => {
    cy.get('#login-form').should('be.visible');
    cy.get('#register-form').should('have.class', 'hidden');
    cy.get('#login-tab').should('have.class', 'active');
  });

  it('bascule vers le formulaire d\'inscription', () => {
    cy.get('#register-tab').click();
    cy.get('#register-form').should('be.visible');
    cy.get('#login-form').should('have.class', 'hidden');
    cy.get('#register-tab').should('have.class', 'active');
  });

  it('valide les champs obligatoires pour le login', () => {
    cy.get('#login-form button[type="submit"]').click();
    cy.get('#login-email:invalid').should('exist');
    cy.get('#login-password:invalid').should('exist');
  });

  it('affiche une erreur pour des identifiants incorrects', () => {
    cy.get('#login-email').type('wrong@example.com');
    cy.get('#login-password').type('wrongpassword');
    cy.get('#login-form button[type="submit"]').click();
    
    cy.on('window:alert', (text) => {
      expect(text).to.contains('Email ou mot de passe incorrect');
    });
  });

  it('connecte un utilisateur existant avec succès', () => {
    cy.createUser();
    
    cy.get('#login-email').type('test@example.com');
    cy.get('#login-password').type('password123');
    cy.get('#login-form button[type="submit"]').click();
    
    cy.get('#auth-section').should('have.class', 'hidden');
    cy.get('#app-section').should('not.have.class', 'hidden');
    cy.get('#user-name').should('contain.text', 'Test User');
  });

  it('valide l\'inscription avec tous les champs', () => {
    cy.get('#register-tab').click();
    
    cy.get('#register-form button[type="submit"]').click();
    cy.get('#register-name:invalid').should('exist');
    cy.get('#register-email:invalid').should('exist');
    cy.get('#register-password:invalid').should('exist');
  });

  it('valide la confirmation du mot de passe', () => {
    cy.get('#register-tab').click();
    
    cy.get('#register-name').type('Nouveau User');
    cy.get('#register-email').type('nouveau@example.com');
    cy.get('#register-password').type('password123');
    cy.get('#register-confirm').type('password456');
    cy.get('#register-form button[type="submit"]').click();
    
    cy.on('window:alert', (text) => {
      expect(text).to.contains('Les mots de passe ne correspondent pas');
    });
  });

  it('valide la longueur minimale du mot de passe', () => {
    cy.get('#register-tab').click();
    
    cy.get('#register-name').type('Nouveau User');
    cy.get('#register-email').type('nouveau@example.com');
    cy.get('#register-password').type('123');
    cy.get('#register-confirm').type('123');
    cy.get('#register-form button[type="submit"]').click();
    
    cy.on('window:alert', (text) => {
      expect(text).to.contains('Le mot de passe doit contenir au moins 6 caractères');
    });
  });

  it('empêche l\'inscription avec un email déjà existant', () => {
    cy.createUser();
    cy.get('#register-tab').click();
    
    cy.get('#register-name').type('Autre User');
    cy.get('#register-email').type('test@example.com');
    cy.get('#register-password').type('password123');
    cy.get('#register-confirm').type('password123');
    cy.get('#register-form button[type="submit"]').click();
    
    cy.on('window:alert', (text) => {
      expect(text).to.contains('Un compte existe déjà avec cet email');
    });
  });

  it('inscrit un nouvel utilisateur avec succès', () => {
    cy.get('#register-tab').click();
    
    cy.get('#register-name').type('Nouveau User');
    cy.get('#register-email').type('nouveau@example.com');
    cy.get('#register-password').type('password123');
    cy.get('#register-confirm').type('password123');
    cy.get('#register-form button[type="submit"]').click();
    
    cy.get('#auth-section').should('have.class', 'hidden');
    cy.get('#app-section').should('not.have.class', 'hidden');
    cy.get('#user-name').should('contain.text', 'Nouveau User');
  });
});