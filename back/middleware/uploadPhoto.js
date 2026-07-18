const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");
require("dotenv").config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "rf-profiles",
    allowed_formats: ["jpg", "jpeg", "png"],
    transformation: [
      { gravity: "face", height: 250, width: 250, crop: "thumb" },
    ],
  },
});

const upload = multer({ storage });

module.exports = upload;
