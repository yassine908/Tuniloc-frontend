import { setupServer } from "msw/node";
import { handlers, resetDb } from "./handlers";

export const server = setupServer(...handlers);

// Helper pour réinitialiser la mini-DB MSW entre les tests d'intégration stateful.
export { resetDb };