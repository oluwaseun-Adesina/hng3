import { DataTypes } from "sequelize";
import {sequelize} from "../config/database.js";

const Status = sequelize.define(
  "Status",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    total_countries: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    last_refreshed_at: {
      type: DataTypes.DATE,
    },
  },
  {
    timestamps: false,
  }
);

export default Status;