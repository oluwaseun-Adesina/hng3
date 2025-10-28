// src/server.js
import { app, sequelize } from './app.js';
import Status from './models/Status.js'; // Import models to sync
import Country from './models/Country.js';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Sync all models. `alter: true` is safer for development
    await sequelize.sync({ alter: true });
    console.log('Database synced successfully.');

    // Ensure the Status row exists
    await Status.findOrCreate({ where: { id: 1 } });
    console.log('Status table initialized.');

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();