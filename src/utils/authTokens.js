const jwt = require("jsonwebtoken");

const ACCESS_TOKEN_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "15m";
const REFRESH_TOKEN_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

const durationToMilliseconds = (duration) => {
    if (typeof duration === "number") return duration * 1000;

    const match = String(duration).trim().match(/^(\d+)\s*(ms|s|m|h|d|w)?$/i);
    if (!match) return 15 * 60 * 1000;

    const amount = Number(match[1]);
    const unit = (match[2] || "ms").toLowerCase();
    const multipliers = {
        ms: 1,
        s: 1000,
        m: 60 * 1000,
        h: 60 * 60 * 1000,
        d: 24 * 60 * 60 * 1000,
        w: 7 * 24 * 60 * 60 * 1000,
    };

    return amount * multipliers[unit];
};

const getCookieOptions = () => {
    const sameSite = (process.env.COOKIE_SAME_SITE || "lax").toLowerCase();

    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production" || sameSite === "none",
        sameSite,
        path: "/",
        ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
    };
};

const getRequestCookies = (req) => {
    if (req.cookies) return req.cookies;

    return (req.headers.cookie || "").split(";").reduce((cookies, cookie) => {
        const separator = cookie.indexOf("=");
        if (separator === -1) return cookies;

        const name = cookie.slice(0, separator).trim();
        const value = cookie.slice(separator + 1).trim();

        try {
            cookies[name] = decodeURIComponent(value);
        } catch {
            cookies[name] = value;
        }

        return cookies;
    }, {});
};

const createAccessToken = (userId, userType) => jwt.sign(
    { userId: String(userId), userType, tokenType: "access" },
    process.env.JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRES_IN }
);

const createRefreshToken = (userId, userType) => jwt.sign(
    { userId: String(userId), userType, tokenType: "refresh" },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
);

const createTokenPair = (userId, userType) => ({
    accessToken: createAccessToken(userId, userType),
    refreshToken: createRefreshToken(userId, userType),
});

const setAccessTokenCookie = (res, accessToken) => {
    res.cookie("token", accessToken, {
        ...getCookieOptions(),
        maxAge: durationToMilliseconds(ACCESS_TOKEN_EXPIRES_IN),
    });
};

const setAuthCookies = (res, { accessToken, refreshToken }) => {
    setAccessTokenCookie(res, accessToken);
    res.cookie("refreshToken", refreshToken, {
        ...getCookieOptions(),
        maxAge: durationToMilliseconds(REFRESH_TOKEN_EXPIRES_IN),
    });
};

const clearAuthCookies = (res) => {
    const options = getCookieOptions();
    res.clearCookie("token", options);
    res.clearCookie("refreshToken", options);
};

module.exports = {
    createAccessToken,
    createRefreshToken,
    createTokenPair,
    setAccessTokenCookie,
    setAuthCookies,
    clearAuthCookies,
    getRequestCookies,
};
