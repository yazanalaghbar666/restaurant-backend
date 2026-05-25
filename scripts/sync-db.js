const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const { sequelize } = require('../models');

const run = async () => {
  const alter = process.env.DB_SYNC_ALTER === 'true';
  await sequelize.authenticate();
  console.log('[DB] Connection has been established successfully.');
  await sequelize.sync({ alter });
  console.log('[DB] Models synchronized.');
  await sequelize.close();
};

run().catch((err) => {
  console.error('Sync failed', err);
  process.exit(1);
});
