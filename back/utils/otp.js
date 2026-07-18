const Otp = require("../models/modelOtp");

function generateOtpCode(length = 6) {
  return Math.floor(Math.random() * Math.pow(10, length))
    .toString()
    .padStart(length, "0");
}

async function createAndSaveOtp(email) {
  // Validación para evitar spam de códigos
  const lastOtp = await Otp.findOne({ email }).sort({ lastRequestedAt: -1 });
  const now = Date.now();
  if (
    lastOtp &&
    lastOtp.lastRequestedAt &&
    now - lastOtp.lastRequestedAt.getTime() < 60 * 1000
  ) {
    // Si pasó menos de un minuto
    throw new Error("Debes esperar antes de solicitar otro código");
  }

  const code = generateOtpCode();
  const expiresAt = new Date(now + 5 * 60 * 1000); // 5 minutos

  // Expirar OTPs anteriores
  await Otp.updateMany({ email, used: false }, { used: true });

  const otp = new Otp({ email, code, expiresAt, lastRequestedAt: now });
  await otp.save();
  return code;
}

module.exports = { generateOtpCode, createAndSaveOtp };
