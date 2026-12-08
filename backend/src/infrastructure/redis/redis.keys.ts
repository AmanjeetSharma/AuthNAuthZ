const PREFIX = "authnauthz";

export const RedisKeys = {

    otp: {
        emailVerification: (userId: string): string => `${PREFIX}:otp:email:${userId}`,

        passwordReset: (userId: string): string => `${PREFIX}:otp:password-reset:${userId}`,
    },

    session: {
        byId: (sessionId: string): string => `${PREFIX}:session:${sessionId}`,

        userSessions: (userId: string): string => `${PREFIX}:user:${userId}:sessions`,
    },

    token: {
        blacklist: (jti: string): string => `${PREFIX}:token:blacklist:${jti}`,
    },

    rateLimit: {
        login: (identifier: string): string => `${PREFIX}:ratelimit:login:${identifier}`,

        otp: (identifier: string): string => `${PREFIX}:ratelimit:otp:${identifier}`,
    },

    mfa: {
        challenge: (challengeId: string): string => `${PREFIX}:mfa:challenge:${challengeId}`,
    },

    authorization: {
        permissions: (userId: string): string => `${PREFIX}:authz:permissions:${userId}`,
    },

} as const;