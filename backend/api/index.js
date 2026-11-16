// api/index.js
// Vercel runs every file in the "api" folder as a serverless function.
// We simply hand it our Express app from ../index.js.
module.exports = require('../index.js');
