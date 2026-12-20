const { ZodError } = require('zod');

exports.notFound = (req, res, next) => {
  next(Object.assign(new Error(`Route not found: ${req.method} ${req.originalUrl}`), { status: 404 }));
};

// Every error leaves the API as { error: { message, details? } }
// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    const details = {};
    err.issues.forEach((i) => (details[i.path.join('.') || 'body'] ??= i.message));
    return res.status(400).json({ error: { message: 'Validation failed', details } });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Malformed JSON in request body' } });
  }
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ error: { message: err.message } });
  }
  console.error(err);
  res.status(500).json({ error: { message: 'Something went wrong on our side' } });
};
