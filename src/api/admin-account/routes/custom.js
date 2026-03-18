module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/admin-login',
      handler: 'admin-account.login',
      config: {
        auth: false,
      },
    },
  ],
};