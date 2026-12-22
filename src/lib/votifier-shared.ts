/**
 * Client-safe Votifier constants shared by the admin form and the
 * server-only sender. Do not import Node built-ins here.
 */
export const VOTIFIER_SERVICE_NAME = "The Hytale Server List";
export const VOTIFIER_DEFAULT_PORT = 8192;
export const VOTIFIER_PROTOCOLS = ["v2", "v1"] as const;
export type VotifierProtocol = (typeof VOTIFIER_PROTOCOLS)[number];
