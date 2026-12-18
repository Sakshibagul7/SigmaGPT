import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "sigmagpt_dev_secret_key_change_in_prod";

export const getJwtSecret = () => process.env.JWT_SECRET || JWT_SECRET;

export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : null;

    if (!token) {
        return res.status(401).json({
            error: "Authentication required. Please log in."
        });
    }

    try {
        const decoded = jwt.verify(token, getJwtSecret());
        req.user = decoded;
        return next();
    } catch (err) {
        return res.status(401).json({
            error: "Invalid or expired token. Please log in again."
        });
    }
};

export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: "You do not have permission to perform this action."
            });
        }
        return next();
    };
};
