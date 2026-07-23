import ky from "ky";

export const apiClient = ky.create({ prefix: process.env.PUBLIC_API_PREFIX! });
