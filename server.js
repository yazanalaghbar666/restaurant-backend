const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 4000;

const start = async () => {
  try {
    if (!process.env.DB_NAME || !process.env.DB_USER || !process.env.DB_HOST) {
      throw new Error('Missing DB env vars. Check DB_NAME, DB_USER, DB_PASSWORD, DB_HOST.');
    }
    await sequelize.authenticate();
    console.log('[DB] Connection has been established successfully.');
    const [dbInfo] = await sequelize.query('SELECT DATABASE() as db');
    console.log('[DB] Using database:', dbInfo?.[0]?.db);
    const alter = process.env.DB_SYNC_ALTER === 'true';
    await sequelize.sync({ alter });
    console.log('[DB] Models synchronized.');
    const [tables] = await sequelize.query('SHOW TABLES');
    console.log('[DB] Tables:', tables.length);

    app.listen(PORT, () => console.log(`[API] KitchenDash running on port ${PORT}`));
  } catch (error) {
    console.error('[DB] Unable to connect:', error);
    process.exit(1);
  }
};

process.on('unhandledRejection', (err) => {
  console.error('[UNHANDLED]', err);
});

start();
