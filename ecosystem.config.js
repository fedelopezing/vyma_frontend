module.exports = {
  apps: [
    {
      name: 'vyma-admin',
      script: 'server.js',
      // Optimizado para VPS CentOS de 2GB: 1 instancia en modo cluster permite reload sin downtime y cuida la RAM
      instances: 1,
      exec_mode: 'cluster',
      autorestart: true,
      max_memory_restart: '500M',
      // Logs unificados relativos
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      merge_logs: true,
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        AUTH_TRUST_HOST: 'true',
      },
      node_args: ['--max_old_space_size=512'],
    },
  ],
};

