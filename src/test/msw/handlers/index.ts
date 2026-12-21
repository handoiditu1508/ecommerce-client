import authHandlers from "./authHandlers";

/**
 * Default handlers for every mocked API. Add one file per `src/redux/apis/*Api.ts` and spread it here.
 */
const handlers = [
  ...authHandlers,
];

export default handlers;
