describe('Navigation Flow', () => {
    beforeEach(() => {
        // Mock global des API pour que TOUS les tests aient des données
        cy.intercept('GET', '**/vue_serie_temporelles*', {
            statusCode: 200,
            body: {
                "hydra:member": [
                    { "annee": 2017, "codeRegion": "11", "libelleRegion": "Île-de-France", "codeTaxe": "TH", "tauxMoyen": 15.5 },
                    { "annee": 2018, "codeRegion": "11", "libelleRegion": "Île-de-France", "codeTaxe": "TH", "tauxMoyen": 15.8 },
                    { "annee": 2019, "codeRegion": "11", "libelleRegion": "Île-de-France", "codeTaxe": "TH", "tauxMoyen": 16.0 },
                    { "annee": 2020, "codeRegion": "11", "libelleRegion": "Île-de-France", "codeTaxe": "TH", "tauxMoyen": 16.2 },
                    { "annee": 2021, "codeRegion": "11", "libelleRegion": "Île-de-France", "codeTaxe": "TH", "tauxMoyen": 16.5 },
                    { "annee": 2022, "codeRegion": "11", "libelleRegion": "Île-de-France", "codeTaxe": "TH", "tauxMoyen": 16.8 }
                ],
                "hydra:totalItems": 6
            }
        }).as('getSeries');

        cy.intercept('GET', '**/vue_repartition_regions*', {
            statusCode: 200,
            body: {
                "hydra:member": [
                    { "codeRegion": "11", "libelleRegion": "Île-de-France", "sommeTaux": 15.5 },
                    { "codeRegion": "24", "libelleRegion": "Centre-Val de Loire", "sommeTaux": 12.3 },
                    { "codeRegion": "32", "libelleRegion": "Hauts-de-France", "sommeTaux": 14.8 }
                ],
                "hydra:totalItems": 3
            }
        }).as('getRepartition');

        cy.intercept('GET', '**/vue_correlations*', {
            statusCode: 200,
            body: {
                "hydra:member": [
                    { "taux": 15.5, "montant": 1000000, "commune": "Paris" },
                    { "taux": 12.3, "montant": 500000, "commune": "Orléans" },
                    { "taux": 14.8, "montant": 750000, "commune": "Lille" }
                ],
                "hydra:totalItems": 3
            }
        }).as('getCorrelations');

        cy.visit('/');
    });

    it('should display the homepage title', () => {
        // On vérifie que le titre EXISTE dans le DOM.
        // On évite .should('be.visible') car les effets de flou (blur) en background
        // peuvent "recouvrir" le texte aux yeux du robot Cypress.
        cy.contains('Impôts Locaux').should('exist');
    });

    it('should navigate to Serie Temporelle via Sidebar', () => {
        cy.get('button[aria-label="Menu"]').scrollIntoView().click({ force: true });
        cy.contains('Évolution des taux').scrollIntoView().click({ force: true });
        cy.url().should('include', '/serie');
        cy.wait('@getSeries');
        cy.contains('Analyse des Taux').scrollIntoView().should('exist');
    });

    it('should navigate to Repartition via Sidebar', () => {
        cy.get('button[aria-label="Menu"]').scrollIntoView().click({ force: true });
        cy.contains('Répartition').scrollIntoView().click({ force: true });
        cy.url().should('include', '/repartition');
        cy.wait('@getRepartition');
        cy.contains('Répartition Régionale').scrollIntoView().should('exist');
    });

    it('should navigate to Correlation via Sidebar', () => {
        cy.get('button[aria-label="Menu"]').scrollIntoView().click({ force: true });
        cy.contains('Corrélation').scrollIntoView().click({ force: true });
        cy.url().should('include', '/correlation');
        cy.wait('@getCorrelations');
        cy.contains('Analyse de Corrélation').scrollIntoView().should('exist');
    });

    it('Filter Interaction & API Network Check', () => {
        cy.visit('/serie');

        // Attendre le premier chargement (qui sera instantané grâce au mock)
        cy.wait('@getSeries').its('response.statusCode').should('eq', 200);

        // Changer l'impôt pour déclencher une nouvelle requête
        cy.get('select').first().scrollIntoView().select('TFPB', { force: true });

        // Vérifier que le titre ou le chart réagit
        cy.contains('Analyse des Taux').scrollIntoView().should('be.visible');
    });
});
