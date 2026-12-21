import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Hosted databases (Aiven, TiDB, PlanetScale) often need SSL.
  // Set DB_SSL=true in .env to turn it on.
  // Some providers (Aiven) sign with their own certificate. Put the text of
  // their CA certificate in DB_SSL_CA.
  ssl:
    process.env.DB_SSL === "true"
      ? { rejectUnauthorized: true, ca: process.env.DB_SSL_CA || undefined }
      : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export default db;
