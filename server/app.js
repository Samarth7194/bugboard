const express = require('express');
const issueRoutes = require('./routes/issues');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
app.use(express.json());
app.use('/api/issues', issueRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
