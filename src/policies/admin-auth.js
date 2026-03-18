'use strict';

const jwt = require('jsonwebtoken');

module.exports = async (ctx, config, { strapi }) => {
  const authHeader = ctx.request.header.authorization;

  if (!authHeader) {
    return false; 
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(
      token,
      strapi.config.get('plugin::users-permissions.jwtSecret')
    );

    ctx.state.admin = decoded;

    return true; 
  } catch (err) {
    return false;
  }
};