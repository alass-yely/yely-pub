"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const database_config_1 = require("../config/database.config");
const databaseConfig = (0, database_config_1.createDatabaseConfig)(process.env);
const dataSource = new typeorm_1.DataSource((0, database_config_1.toDataSourceOptions)(databaseConfig));
exports.default = dataSource;
//# sourceMappingURL=data-source.js.map