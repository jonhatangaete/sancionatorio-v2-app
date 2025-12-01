export const REQUIRED_ENV_VARIABLES = [
    "CONSUL_HOST",
    "CONSUL_PORT",
    "CONSUL_SECURE",
    "CONSUL_PROMISIFY",
    "CONSUL_ACL_TOKEN",
    "NODE_ENV",
    "url",
];

export function validateEnvironmentVariables(): void {
    const missingVariables = REQUIRED_ENV_VARIABLES.filter(
        (variable) => !process.env[variable],
    );

    if (missingVariables.length > 0) {
        throw new Error(
            `Variables de entorno requeridas no encontradas: ${missingVariables.join(", ")}`,
        );
    }
}
