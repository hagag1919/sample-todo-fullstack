const { Sequelize } = require('sequelize');
const mysql = require('mysql2/promise');

const {
  DB_NAME = 'todo_app',
  DB_USER = 'root',
  DB_PASSWORD = '123456',
  DB_HOST = '127.0.0.1',
  DB_PORT = 3306
} = process.env;

const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: 'mysql',
  logging: false,
  define: {
    underscored: true
  }
});

const ensureDatabase = async () => {
  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD
  });

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
  await connection.end();
};

module.exports = {
  sequelize,
  ensureDatabase
};
