// Logger middleware
const logger = (req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
};

// Authentication middleware
const requireAuth = (req, res, next) => {
    const token = req.headers['authorization'];

    if (!token || token !== 'Bearer library-secret') {
        const error = new Error('Unauthorized: valid token is required');
        error.status = 401;
        return next(error);
    }

    next();
};

// 404 handler for unknown URLs
const notFound = (req, res, next) => {
    const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
    error.status = 404;
    next(error);
};

// Error handler
const errorHandler = (err, req, res, next) => {
    const status = err.status || 500;

    res.status(status).json({
        error: err.message
    });
};

module.exports = {
    logger,
    requireAuth,
    notFound,
    errorHandler
};