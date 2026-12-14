const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    try {
        // Access token
        let token = req.cookies.token;
        console.log("Access token found:", token);
        if (!token) {
            const refreshToken = req.cookies.refreshToken;

            if (!refreshToken) {
                return res.status(401).json({
                    message: "Authentication required",
                });
            }

            try {
                console.log("Refresh token found:", refreshToken);
                // Refresh token verify
                const decoded = jwt.verify(
                    refreshToken,
                    process.env.JWT_REFRESH_SECRET
                );

                // New access token create
                token = jwt.sign(
                    {
                        userId: decoded.userId,
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: "15m",
                    }
                );

                // New access token cookie mein save
                res.cookie("token", token, {
                    httpOnly: true,
                    secure: false,
                    sameSite: "strict",
                    maxAge: 15 * 60 * 1000,
                });

                // User information
                req.user = decoded;

                return next();

            } catch (error) {
                return res.status(401).json({
                    message: "Refresh token expired. Please login again",
                });
            }
        }

        // Access token verify
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token",
        });
    }
};

module.exports = authMiddleware;  