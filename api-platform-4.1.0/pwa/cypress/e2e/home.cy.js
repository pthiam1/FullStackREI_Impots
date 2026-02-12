describe('Navigation Flow', () => {
    beforeEach(() => {
        cy.visit('/');
    });

    it('should display the homepage title', () => {
        cy.contains('Impôts Locaux').should('be.visible');
    });

    it('should navigate to Serie Temporelle via Sidebar', () => {
        cy.get('button[aria-label="Menu"]').click();
        cy.contains('Évolution des taux').click();
        cy.url().should('include', '/serie');
    });

    it('should navigate to Repartition via Sidebar', () => {
        cy.get('button[aria-label="Menu"]').click();
        cy.contains('Répartition').click();
        cy.url().should('include', '/repartition');
    });

    it('should navigate to Correlation via Sidebar', () => {
        cy.get('button[aria-label="Menu"]').click();
        cy.contains('Corrélation').click();
        cy.url().should('include', '/correlation');
    });
});
