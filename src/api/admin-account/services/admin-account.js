'use strict';

/**
 * admin-account service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::admin-account.admin-account');
