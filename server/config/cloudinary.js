import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadImage = async (dataUrl) => {
  try {
    const result = await cloudinary.uploader.upload(dataUrl);
    return result.secure_url;
  } catch (error) {
    // Cloudinary errors do not always look like normal Error objects
    console.error("Cloudinary upload failed:", error);
    throw new Error("Image upload failed. Check the Cloudinary keys in server/.env");
  }
};
