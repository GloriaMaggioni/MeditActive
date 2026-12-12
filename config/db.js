import { createPool } from 'mysql2';
import dotenv from 'dotenv'
dotenv.config()


const pool = createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    dateStrings: true

}).promise()






export default pool