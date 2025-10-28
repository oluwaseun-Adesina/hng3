// src/routes/index.js
import express from 'express';
// Import all named exports from the controller file
import * as controller from '../controllers/countryController.js';

const router = express.Router();

router.post('/countries/refresh', controller.refreshData);
router.get('/countries', controller.getAllCountries);
router.get('/countries/image', controller.getSummaryImage);
router.get('/countries/:name', controller.getCountryByName);
router.delete('/countries/:name', controller.deleteCountry);
router.get('/status', controller.getStatus);

export default router;