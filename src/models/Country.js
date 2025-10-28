import { DataTypes} from 'sequelize';
import {sequelize} from '../config/database.js';

const Country = sequelize.define(
    'Country',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        capital: {
            type: DataTypes.STRING,
        },
        region: {
            type: DataTypes.STRING,
        },
        population: {
            type: DataTypes.INTEGER,
        },
        currency_code: {
            type: DataTypes.STRING,
        },
        exchange_rate: {
            type: DataTypes.FLOAT,
        },
        estimated_gdp: {
            type: DataTypes.FLOAT,
        },
        flag_url: {
            type: DataTypes.STRING,
        },
        last_refreshed_at:{
            type: DataTypes.DATE,
            field: 'updatedAt'
        }

    },
    {
        timestamps: true,
        updatedAt: 'updatedAt',
        createdAt: 'createdAt',
    }
);

export default Country;