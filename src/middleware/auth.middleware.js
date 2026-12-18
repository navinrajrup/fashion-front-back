const jwt = require("jsonwebtoken");
const {
    createAccessToken,
    getRequestCookies,
    setAccessTokenCookie,
} = require("../utils/authTokens");

const authMiddleware = (req, res, next) => {
    try {
        const cookies = getRequestCookies(req);
        const authHeader = req.headers.authorization || "";
        const bearerToken = authHeader.startsWith("Bearer ")
            ? authHeader.slice(7).trim()
            : null;
        const accessToken = bearerToken || cookies.token;

        if (accessToken) {
            try {
                const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);
                if (decoded.tokenType && decoded.tokenType !== "access") {
                    throw new Error("Invalid access token type");
                }

                req.user = decoded;
                return next();
            } catch (error) {
                // An expired access token can still be renewed using the refresh cookie.
                if (bearerToken && !cookies.refreshToken) {
                    return res.status(401).json({
                        message: "Invalid or expired token",
                    });
                }
            }
        }

        const refreshToken = cookies.refreshToken;
        if (!refreshToken) {
            return res.status(401).json({
                message: accessToken
                    ? "Invalid or expired token"
                    : "Authentication required",
            });
        }

        try {
            const decoded = jwt.verify(
                refreshToken,
                process.env.JWT_REFRESH_SECRET
            );
            if (decoded.tokenType && decoded.tokenType !== "refresh") {
                throw new Error("Invalid refresh token type");
            }
            if (!decoded.userId) {
                throw new Error("Refresh token has no user ID");
            }

            const newAccessToken = createAccessToken(decoded.userId, decoded.userType);
            setAccessTokenCookie(res, newAccessToken);
            req.user = {
                userId: decoded.userId,
                userType: decoded.userType,
            };
            return next();
        } catch (error) {
            return res.status(401).json({
                message: "Refresh token expired or invalid. Please log in again",
            });
        }

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token",
        });
    }
};

module.exports = authMiddleware;
