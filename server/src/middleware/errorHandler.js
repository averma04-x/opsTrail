
const errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);

    return res.status(400).json({
      message: 'Validation failed',
      errors: messages,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      message: 'Invalid ID format',
    });
  }

  const status = err.statusCode || 500;

  if (status === 500) {
    console.error(err);
  }

  res.status(status).json({
    message: status === 500 ? 'Server error' : err.message,
  });
};

module.exports = errorHandler;
