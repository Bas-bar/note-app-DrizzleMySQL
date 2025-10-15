import type { Config } from "drizzle-kit";

const config: Config = {
  schema: "./src/db/schema.ts", // källa
  out: "./migrations", // var migreringar sparas
  driver: "mysql2",
  dbCredentials: {
    host: process.env.MYSQL_HOST ?? "127.0.0.1",
    port: process.env.MYSQL_PORT ? Number(process.env.MYSQL_PORT) : 3306,
    user: process.env.MYSQL_USER ?? "root",
    password: process.env.MYSQL_PASSWORD ?? "",
    database: process.env.MYSQL_DB ?? "notes_dev",
  },
};

export default config;
