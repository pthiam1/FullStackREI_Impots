const { defineConfig } = require("cypress");

module.exports = defineConfig({
    e2e: {
        baseUrl: 'http://127.0.0.1:3000',
        defaultCommandTimeout: 15000,
        pageLoadTimeout: 30000,
        requestTimeout: 15000,
        setupNodeEvents(on, config) {
            // implement node event listeners here
        },
    },
});
