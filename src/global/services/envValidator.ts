"use server"
import { createRequire } from "node:module";
const require = createRequire(import.meta.url)
const { SagRegistroLog: sagLog } = require('@sag/registrologs')

export const REQUIRED_ENV_VARIABLES = [
    "CONSUL_HOST",
    "CONSUL_PORT",
    "CONSUL_SECURE",
    "CONSUL_PROMISIFY",
    "CONSUL_ACL_TOKEN",
    "NODE_ENV",
];

export function validateEnvironmentVariables(): void {
    const missingVariables = REQUIRED_ENV_VARIABLES.filter(
        (variable) => !process.env[variable],
    );

    if (missingVariables.length > 0) {
        sagLog.logError(
            "❌ Missing required environment variables:",
            missingVariables.join(", "),
        );
        throw new Error(
            `Missing required environment variables: ${missingVariables.join(", ")}`,
        );
    }
}
