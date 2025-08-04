describe('Tests d\'ajout de tâche', () => {
  beforeEach(() => {
    cy.clearStorage();
    cy.visit('index.html');
    cy.createUser();
    cy.loginUser();
  });

  it('affiche le formulaire d\'ajout de tâche', () => {
    cy.get('#add-todo-form').should('be.visible');
    cy.get('#todo-input').should('be.visible');
    cy.get('#add-todo-form button[type="submit"]').should('be.visible');
  });

  it('ajoute une nouvelle tâche avec succès', () => {
    const taskText = 'Ma première tâche';
    
    cy.get('#todo-input').type(taskText);
    cy.get('#add-todo-form button[type="submit"]').click();
    
    cy.get('#todos-list .todo-item').should('contain.text', taskText);
    cy.get('#todo-input').should('have.value', '');
    cy.get('#todo-count').should('contain.text', '1 tâche');
  });

  it('n\'ajoute pas de tâche vide', () => {
    cy.get('#add-todo-form button[type="submit"]').click();
    cy.get('#todos-list .todo-item .todo-text').should('contain.text', 'Aucune tâche à afficher');
  });

  it('n\'ajoute pas de tâche avec seulement des espaces', () => {
    cy.get('#todo-input').type('   ');
    cy.get('#add-todo-form button[type="submit"]').click();
    cy.get('#todos-list .todo-item .todo-text').should('contain.text', 'Aucune tâche à afficher');
  });

  it('ajoute plusieurs tâches', () => {
    const tasks = ['Tâche 1', 'Tâche 2', 'Tâche 3'];
    
    tasks.forEach(task => {
      cy.get('#todo-input').type(task);
      cy.get('#add-todo-form button[type="submit"]').click();
    });
    
    cy.get('#todos-list .todo-item').should('have.length', 3);
    cy.get('#todo-count').should('contain.text', '3 tâches');
    
    tasks.forEach(task => {
      cy.get('#todos-list').should('contain.text', task);
    });
  });

  it('marque une tâche comme terminée', () => {
    cy.get('#todo-input').type('Tâche à terminer');
    cy.get('#add-todo-form button[type="submit"]').click();
    
    cy.get('#todos-list .todo-item .todo-checkbox').click();
    cy.get('#todos-list .todo-item').should('have.class', 'completed');
    cy.get('#todo-count').should('contain.text', '1 tâche (0 active, 1 terminée)');
  });

  it('démarque une tâche terminée', () => {
    cy.get('#todo-input').type('Tâche à démarquer');
    cy.get('#add-todo-form button[type="submit"]').click();
    
    cy.get('#todos-list .todo-item .todo-checkbox').click();
    cy.get('#todos-list .todo-item').should('have.class', 'completed');
    
    cy.get('#todos-list .todo-item .todo-checkbox').click();
    cy.get('#todos-list .todo-item').should('not.have.class', 'completed');
    cy.get('#todo-count').should('contain.text', '1 tâche');
  });

  it('modifie une tâche existante', () => {
    const originalText = 'Tâche originale';
    const newText = 'Tâche modifiée';
    
    cy.get('#todo-input').type(originalText);
    cy.get('#add-todo-form button[type="submit"]').click();
    
    cy.window().then((win) => {
      cy.stub(win, 'prompt').returns(newText);
    });
    
    cy.get('#todos-list .todo-item .btn-edit').click();
    cy.get('#todos-list .todo-item').should('contain.text', newText);
  });

  it('annule la modification d\'une tâche', () => {
    const originalText = 'Tâche à ne pas modifier';
    
    cy.get('#todo-input').type(originalText);
    cy.get('#add-todo-form button[type="submit"]').click();
    
    cy.window().then((win) => {
      cy.stub(win, 'prompt').returns(null);
    });
    
    cy.get('#todos-list .todo-item .btn-edit').click();
    cy.get('#todos-list .todo-item').should('contain.text', originalText);
  });

  it('supprime une tâche', () => {
    cy.get('#todo-input').type('Tâche à supprimer');
    cy.get('#add-todo-form button[type="submit"]').click();
    
    cy.window().then((win) => {
      cy.stub(win, 'confirm').returns(true);
    });
    
    cy.get('#todos-list .todo-item .btn-delete').click();
    cy.get('#todos-list .todo-item .todo-text').should('contain.text', 'Aucune tâche à afficher');
  });

  it('annule la suppression d\'une tâche', () => {
    const taskText = 'Tâche à ne pas supprimer';
    
    cy.get('#todo-input').type(taskText);
    cy.get('#add-todo-form button[type="submit"]').click();
    
    cy.window().then((win) => {
      cy.stub(win, 'confirm').returns(false);
    });
    
    cy.get('#todos-list .todo-item .btn-delete').click();
    cy.get('#todos-list .todo-item').should('contain.text', taskText);
  });

  it('filtre les tâches actives', () => {
    cy.get('#todo-input').type('Tâche active');
    cy.get('#add-todo-form button[type="submit"]').click();
    
    cy.get('#todo-input').type('Tâche terminée');
    cy.get('#add-todo-form button[type="submit"]').click();
    cy.get('#todos-list .todo-item:last .todo-checkbox').click();
    
    cy.get('#active-filter').click();
    cy.get('#todos-list .todo-item').should('have.length', 1);
    cy.get('#todos-list').should('contain.text', 'Tâche active');
  });

  it('filtre les tâches terminées', () => {
    cy.get('#todo-input').type('Tâche active');
    cy.get('#add-todo-form button[type="submit"]').click();
    
    cy.get('#todo-input').type('Tâche terminée');
    cy.get('#add-todo-form button[type="submit"]').click();
    cy.get('#todos-list .todo-item:last .todo-checkbox').click();
    
    cy.get('#completed-filter').click();
    cy.get('#todos-list .todo-item').should('have.length', 1);
    cy.get('#todos-list').should('contain.text', 'Tâche terminée');
  });

  it('supprime toutes les tâches terminées', () => {
    cy.get('#todo-input').type('Tâche active');
    cy.get('#add-todo-form button[type="submit"]').click();
    
    cy.get('#todo-input').type('Tâche terminée 1');
    cy.get('#add-todo-form button[type="submit"]').click();
    cy.get('#todos-list .todo-item:last .todo-checkbox').click();
    
    cy.get('#todo-input').type('Tâche terminée 2');
    cy.get('#add-todo-form button[type="submit"]').click();
    cy.get('#todos-list .todo-item:last .todo-checkbox').click();
    
    cy.window().then((win) => {
      cy.stub(win, 'confirm').returns(true);
    });
    
    cy.get('#clear-completed').click();
    cy.get('#todos-list .todo-item').should('have.length', 1);
    cy.get('#todos-list').should('contain.text', 'Tâche active');
  });
});