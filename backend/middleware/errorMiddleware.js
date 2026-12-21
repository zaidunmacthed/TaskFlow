
const errorHandler = (err, req, res, next) => {
    let statusCode = 500;

    if (
        err.name === 'ValidationError' ||
        err.name === 'CastError'
    ) {
        statusCode = 400;
    }

    if (err.code === 11000) {
        statusCode = 409;
    }

    res.status(statusCode).json({
        message: err.message || 'Internal Server Error'
    });
};

module.exports = errorHandler;
