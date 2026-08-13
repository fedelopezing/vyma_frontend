module.exports = {
  apps: [
    {
      name: 'vyma-admin',
      script: 'server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        AUTH_TRUST_HOST: 'true',
      },
    },
  ],
};
