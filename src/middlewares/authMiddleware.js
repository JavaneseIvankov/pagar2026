const jwt = require('jsonwebtoken');

const authMiddleware = {
    verifyToken(req, res, next) {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                status: 'error', 
                message: 'Access denied. No token provided.' 
            });
        }

        const token = authHeader.split(' ')[1];

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET); 
            req.user = decoded; 
            next();
        } catch (error) {
            return res.status(401).json({ 
                status: 'error', 
                message: 'Invalid or expired token.' 
            });
        }
    },

    // For public read-only routes: a valid Bearer token sets req.user; a
    // missing, invalid or expired token is treated as anonymous (never 401),
    // so a stale cookie cannot break the public pages.
    optionalAuth(req, res, next) {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            try {
                req.user = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
            } catch (error) {
                req.user = undefined;
            }
        }
        next();
    },

    isAdmin(req, res, next) {
        if (!req.user || req.user.role !== 'ADMIN') {
            return res.status(403).json({ 
                status: 'error', 
                message: 'Access denied. You do not have ADMIN privileges.' 
            });
        }
        next();
    },

    isSppg(req, res, next) {
        if (!req.user || req.user.role !== 'SPPG') {
            return res.status(403).json({ 
                status: 'error', 
                message: 'Access denied. Requires SPPG role.' 
            });
        }
        next();
    },

    isSchool(req, res, next) {
        if (!req.user || req.user.role !== 'SCHOOL') {
            return res.status(403).json({ 
                status: 'error', 
                message: 'Access denied. Requires SCHOOL role.' 
            });
        }
        next();
    },

    isPublic(req, res, next) {
        if (!req.user || req.user.role !== 'PUBLIC') {
            return res.status(403).json({ 
                status: 'error', 
                message: 'Access denied. Requires PUBLIC role.' 
            });
        }
        next();
    }
};

module.exports = authMiddleware;
