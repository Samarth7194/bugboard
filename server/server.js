const mongoose = require('mongoose');
const app = require('./app');

const { MONGODB_URI = 'mongodb://127.0.0.1:27017/bugboard', PORT = 5000 } = process.env;

mongoose
  .connect(MONGODB_URI)
  .then(() => app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
