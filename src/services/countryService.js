// src/services/countryService.js
import axios from 'axios';
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import Country from '../models/Country.js';
import Status from '../models/Status.js';
import { generateSummaryImage } from './imageService.js';

// Custom error for external API failures
export class ExternalApiError extends Error {
  constructor(message, service, original) {
    super(message);
    this.name = 'ExternalApiError';
    this.statusCode = 503;
    this.service = service;
    this.original = original;
  }
}

// Helper: keep only attributes defined on the model
const sanitizeForModel = (Model, obj) => {
  const allowed = Object.keys(Model.rawAttributes || {});
  return Object.fromEntries(Object.entries(obj).filter(([k]) => allowed.includes(k)));
};

// Fetches data from restcountries.com
const fetchExternalCountries = async () => {
  try {
    const response = await axios.get(
      'https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies', 
      {timeout: 10000}
    );
    return response.data;
  } catch (error) {
      console.error('fetchExternalCountries failed:', {
      message: error.message,
      code: error.code,
      responseStatus: error.response?.status,
      responseData: error.response?.data,
    });
    throw new ExternalApiError(
      'Could not fetch data from Countries API',
      'restcountries.com',
      error
    );
  }
};

// Fetches data from open.er-api.com
const fetchExchangeRates = async () => {
  try {
    const response = await axios.get('https://open.er-api.com/v6/latest/USD');
    return response.data.rates;
  } catch (error) {
    throw new ExternalApiError(
      'Could not fetch data from Exchange Rate API',
      'open.er-api.com',
      error
    );
  }
};

// Main service function to refresh all data
export const refreshCountries = async () => {
  const [countries, rates] = await Promise.all([
    fetchExternalCountries(),
    fetchExchangeRates(),
  ]);

  const transaction = await sequelize.transaction();
  let totalCountries = 0;
  const refreshTime = new Date();

  try {
    for (const country of countries) {
      const currency =
        country.currencies && country.currencies.length > 0
          ? country.currencies[0]
          : null;
      const currency_code = currency ? currency.code : null;

      let exchange_rate = null;
      if (currency_code && rates[currency_code]) {
        exchange_rate = rates[currency_code];
      }

      let estimated_gdp = null;
      if (currency_code === null) {
        estimated_gdp = 0;
      } else if (exchange_rate !== null) {
        const multiplier = Math.random() * (2000 - 1000) + 1000;
        estimated_gdp = (country.population * multiplier) / exchange_rate;
      }

      const countryData = {
        name: country.name,
        capital: country.capital || null,
        region: country.region || null,
        population: country.population || 0,
        currency_code: currency_code,
        exchange_rate: exchange_rate,
        estimated_gdp: estimated_gdp,
        flag_url: country.flag || null,
      };

      const defaults = sanitizeForModel(Country, countryData);

      const [dbCountry, created] = await Country.findOrCreate({
        where: { name: country.name },
        defaults,
        transaction: transaction,
      });

      if (!created) {
        // update only allowed attributes
        await dbCountry.update(sanitizeForModel(Country, countryData), { transaction: transaction });
      }
      totalCountries++;
    }

    await Status.upsert(
      { id: 1, total_countries: totalCountries, last_refreshed_at: refreshTime },
      { transaction: transaction }
    );

    await transaction.commit();

    // Generate image after commit
    generateSummaryImage(totalCountries, refreshTime, Country).catch(console.error);

    return {
      message: 'Data refreshed successfully',
      total_countries: totalCountries,
      last_refreshed_at: refreshTime,
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};