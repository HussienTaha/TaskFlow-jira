import { v2 as cloudinary } from "cloudinary"
import { loadEnv } from "../config/loadEnv.js";

loadEnv();
cloudinary.config({
api_key: process.env.CLOUDINARY_API_KEY,
api_secret: process.env.CLOUDINARY_API_SECRET,
cloud_name: process.env.CLOUDINARY_CLOUD_NAME
})

export default cloudinary
