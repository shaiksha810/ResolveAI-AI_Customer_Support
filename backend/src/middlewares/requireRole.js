export function requireRole(...allowedRoles) {

    return function (req, res, next) {

        const role = req.tenant?.role;

        if (!role || !allowedRoles.includes(role)) {

            return res.status(403).json({
                message: "Insufficient permissions"
            });

        }

        next();
    };
}