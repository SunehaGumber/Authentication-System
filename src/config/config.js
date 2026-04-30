import dotenv from 'dotenv';
dotenv.config();

if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in env file.");
}
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in env");
}
if (!process.env.CLIENT_USER) {
    throw new Error("CLIENT_USER is missing in env");
}
if (!process.env.REFRESH_TOKEN) {
    throw new Error("REFRESH TOKEN is missing in env")
}
if (!process.env.CLIENT_ID) {
    throw new Error("CLIENT ID is missing in env")
}
if (!process.env.CLIENT_SECRET) {
    throw new Error("CLIENT SECRET is missing in env")
}
const config = {
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    CLIENT_USER: process.env.CLIENT_USER,
    CLIENT_ID: process.env.CLIENT_ID,
    CLIENT_SECRET: process.env.CLIENT_SECRET,
    REFRESH_TOKEN:process.env.REFRESH_TOKEN
}

export default config;