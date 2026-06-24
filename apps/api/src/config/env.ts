import dotenv from "dotenv";

dotenv.config();

interface ApiConfig {
  port: number;
  corsOrigin: string;
  authTokenSecret: string;
}

export function getConfig(): ApiConfig {
  return {
    port: Number.parseInt(process.env.PORT ?? "4000", 10),
    corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
    authTokenSecret: process.env.AUTH_TOKEN_SECRET ?? "dev-only-change-me"
  };
}
