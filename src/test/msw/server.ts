import { setupServer } from "msw/node";
import handlers from "./handlers";

/**
 * Mock API server shared by all tests. Default handlers return happy-path responses;
 * a test overrides one endpoint with `server.use(...)`, which is reset after each test.
 */
const server = setupServer(...handlers);

export default server;
