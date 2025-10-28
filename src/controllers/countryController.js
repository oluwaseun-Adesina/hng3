// src/controllers/countryController.js
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import Country from '../models/Country.js';
import Status from '../models/Status.js';
import { refreshCountries } from '../services/countryService.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url'; // We need this again to find the image

// --- Get __dirname replacement for serving the file ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// ------------------------------------------------------

// POST /countries/refresh
export const refreshData = async (req, res, next) => {
  try {
    const result = await refreshCountries();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// GET /countries
export const getAllCountries = async (req, res, next) => {
  try {
    const { region, currency, sort } = req.query;
    const where = {};
    let order = [['name', 'ASC']];

    if (region) {
      where.region = { [Op.like]: region };
    }
    if (currency) {
      where.currency_code = { [Op.like]: currency };
    }
    if (sort === 'gdp_desc') {
      order = [
        [sequelize.literal('estimated_gdp IS NULL'), 'ASC'],
        ['estimated_gdp', 'DESC'],
      ];
    }


    const countries = await Country.findAll({ where, order });
    res.status(200).json(countries);
  } catch (error) {
    next(error);
  }
};

// GET /countries/:name
export const getCountryByName = async (req, res, next) => {
  try {
    const { name } = req.params;
    const country = await Country.findOne({
      where: { name: { [Op.like]: name } },
    });

    if (!country) {
      return res.status(404).json({ error: 'Country not found' });
    }
    res.status(200).json(country);
  } catch (error) {
    next(error);
  }
};

// DELETE /countries/:name
export const deleteCountry = async (req, res, next) => {
  try {
    const { name } = req.params;
    const deleted = await Country.destroy({
      where: { name: { [Op.like]: name } },
    });

    if (deleted === 0) {
      return res.status(404).json({ error: 'Country not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

// GET /status
export const getStatus = async (req, res, next) => {
  try {
    const status = await Status.findByPk(1);
    if (!status) {
      return res
        .status(200)
        .json({ total_countries: 0, last_refreshed_at: null });
    }
    res.status(200).json(status);
  } catch (error) {
    next(error);
  }
};

// GET /countries/image
export const getSummaryImage = (req, res, next) => {
  try {
    // We use path.join to go from this file, up two directories, then into 'cache'
    const imagePath = path.join(__dirname, '../../cache/summary.png');
    if (fs.existsSync(imagePath)) {
      res.sendFile(imagePath);
    } else {
      res.status(404).json({ error: 'Summary image not found' });
    }
  } catch (error) {
    next(error);
  }
};