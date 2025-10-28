import {Sequelize} from 'sequelize';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const unquote = (v) => (typeof v === 'string' ? v.replace(/^['"]|['"]$/g, '') : v);

const DB_HOST = unquote(process.env.DB_HOST);
const DB_USER = unquote(process.env.DB_USER);
const DB_PASS = unquote(process.env.DB_PASS);
const DB_NAME = unquote(process.env.DB_NAME);
const DB_PORT = process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined;
const DB_DIALECT = unquote(process.env.DB_DIALECT) || 'mysql';

let ca;
try {
  const caPath = path.join(__dirname, '../../certs/ca.pem');
  if (fs.existsSync(caPath)) ca = fs.readFileSync(caPath);
} catch (e) {
  console.warn('Could not read CA file:', e.message);
}

export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: DB_DIALECT,
  logging: false,
  dialectOptions: ca ? { ssl: { rejectUnauthorized: true, ca } } : undefined,
});