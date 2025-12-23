export enum CookieName {
    AUTH_TOKEN = 'auth_token',
}

export enum CookieMaxAge {
    AUTH_TOKEN = 60 * 60 * 2, // 2 horas
    ZERO = 0,
    EXPIRE = 0,
    DELETE = 0
}