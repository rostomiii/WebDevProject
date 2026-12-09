
describe("Daytime Radio - E2E Testing", () => {

  it("Loads the homepage and radio player", () => {
    cy.visit("/");

    cy.get("h1").should("contain", "Daytime Radio");

    cy.contains("Live radio").should("be.visible");

    cy.get("audio")
      .should("exist")
      .and("have.attr", "controls");
  });

  it("Displays and filters the song catalog", () => {
    cy.visit("/");

    cy.contains("Song catalog").should("be.visible");

    cy.get(".catalog-list li")
      .should("have.length.greaterThan", 0);

    cy.get(".catalog-list li a")
      .first()
      .invoke("text")
      .then(title => {
        cy.get('input[type="search"]').type(title.trim());

        cy.get(".catalog-list")
          .should("contain", title.trim());
      });
  });

  it("Protects playlists from unauthenticated users", () => {
    cy.visit("/playlists");

    cy.location("pathname").should("eq", "/signin");

    cy.get("h1").should("contain", "Sign in");
  });

  it("Displays the registration form", () => {
    cy.visit("/signup");

    cy.get('input[name="name"]').should("be.visible");
    cy.get('input[name="email"]').should("be.visible");
    cy.get('input[name="password"]').should("be.visible");

    cy.contains("button", "Sign up").should("be.visible");
  });

  it("Registers, signs in, manages a playlist and signs out", () => {

    const email = `cypress.${Date.now()}@example.com`;
    const password = "CypressTest123!";
    const playlist = `Cypress Playlist ${Date.now()}`;

    // Register a new test user
    cy.visit("/signup");

    cy.get('input[name="name"]').type("Cypress Test User");
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password, {
      log: false
    });

    cy.contains("button", "Sign up").click();

    cy.location("pathname", { timeout: 60000 })
      .should("eq", "/signin");

    cy.contains("Account created").should("be.visible");

    // Sign in
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password, {
      log: false
    });

    cy.contains("button", "Sign in").click();

    cy.location("pathname", { timeout: 60000 })
      .should("eq", "/playlists");

    cy.contains("My playlists").should("be.visible");

    // Create playlist
    cy.get('input[name="name"]').type(playlist);

    cy.get('textarea[name="description"]')
      .type("Automated Cypress E2E test.");

    cy.contains("button", "Create playlist").click();

    cy.get("h1").should("have.text", playlist);

    // Add an existing song
    cy.get('select[name="songId"]')
      .find("option")
      .first()
      .invoke("val")
      .then(songId => {
        cy.get('select[name="songId"]').select(songId);
      });

    cy.contains("button", "Add to playlist").click();

    cy.contains("button", /^Remove$/)
      .should("be.visible");

    // Verify persistence
    cy.reload();

    cy.contains("button", /^Remove$/)
      .should("be.visible");

    // Update playlist
    cy.get('input[name="name"]')
      .clear()
      .type(`${playlist} Updated`);

    cy.contains("button", "Save playlist").click();

    cy.get("h1").should("have.text", `${playlist} Updated`);

    // Delete only the playlist created by this test
    cy.on("window:confirm", () => true);

    cy.contains("button", "Delete playlist").click();

    cy.location("pathname").should("eq", "/playlists");

    cy.contains("Your playlists will appear here")
      .should("be.visible");

    // Sign out
    cy.contains("button", "Sign out").click();

    cy.location("pathname").should("eq", "/");

    cy.window().should(win => {
      expect(win.sessionStorage.getItem("radio.token"))
        .to.equal(null);
    });

    cy.visit("/playlists");

    cy.location("pathname").should("eq", "/signin");
  });
});
