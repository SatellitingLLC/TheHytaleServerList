// Compatibility alias: the docs reference /api/v1, while classic server-list
// plugins often expect the API at /api. Both hit the same handlers.
export const dynamic = "force-dynamic";

export { GET, POST, OPTIONS } from "./v1/route";
