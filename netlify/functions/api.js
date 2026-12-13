'use strict';

// Runs the whole Express API as one Netlify Function. netlify.toml rewrites
// every path to this function, so the public URLs stay the same as on a
// long-running server (`/`, `/pagar/v1/...`).

// Netlify does not set NODE_ENV for functions. src/models picks the database
// config from it, so default to production before anything requires it.
process.env.NODE_ENV = process.env.NODE_ENV || 'production';

const serverless = require('serverless-http');
const {
  isProduction,
  getMissingProductionEnv,
  warnAboutOptionalEnv,
} = require('../../src/utils/env');

// Responses with these content types are base64-encoded for the Lambda
// response (report export as PDF/Excel).
const BINARY_CONTENT_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/octet-stream',
  'image/*',
];

function misconfiguredHandler(missingEnv) {
  console.error(`Missing required environment variables: ${missingEnv.join(', ')}`);

  return async () => ({
    statusCode: 500,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'error', message: 'Server is misconfigured.' }),
  });
}

function createHandler() {
  const missingEnv = isProduction() ? getMissingProductionEnv() : [];
  if (missingEnv.length > 0) {
    return misconfiguredHandler(missingEnv);
  }
  warnAboutOptionalEnv();

  const { sequelize } = require('../../src/models');
  const app = require('../../src/app');
  const handleRequest = serverless(app, {
    // Direct calls to /.netlify/functions/api/... map to the same routes.
    basePath: '/.netlify/functions/api',
    binary: BINARY_CONTENT_TYPES,
  });

  let isFirstInvocation = true;

  // Open database connections per invocation and close them before
  // returning, as recommended for Sequelize on AWS Lambda: a frozen function
  // instance would otherwise keep sockets the database may have dropped,
  // and the next request would fail on a dead connection.
  return async (event, context) => {
    if (!isFirstInvocation) {
      sequelize.connectionManager.initPools();
      // close() replaces getConnection on the instance with one that
      // throws; remove it so the prototype method is used again.
      if (Object.prototype.hasOwnProperty.call(sequelize.connectionManager, 'getConnection')) {
        delete sequelize.connectionManager.getConnection;
      }
    }
    isFirstInvocation = false;

    try {
      return await handleRequest(event, context);
    } finally {
      try {
        await sequelize.connectionManager.close();
      } catch (error) {
        console.error('Failed to close database connections:', error);
      }
    }
  };
}

exports.handler = createHandler();
