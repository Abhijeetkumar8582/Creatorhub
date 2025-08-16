function notFoundHandler(req, res, next) {
    res.status(404).json({ message: 'Route not found' });
}

function globalErrorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
    console.error(err);
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    res.status(statusCode).json({ message });
}

module.exports = { notFoundHandler, globalErrorHandler };


