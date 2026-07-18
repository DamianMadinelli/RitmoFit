const nodemailer = require("nodemailer");

let transporter = null;

// Crear transporter solo cuando se necesita
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      // Sin pool - conexiones bajo demanda
      pool: false,
      tls: { rejectUnauthorized: false },
    });
  }
  return transporter;
}

// Pre-warming: hacer una verificación rápida para "calentar" la conexión
async function warmUpConnection() {
  try {
    const transporter = getTransporter();
    await transporter.verify();
    console.log("✅ Conexión de email pre-calentada");
  } catch (error) {
    console.log("⚠️ Pre-warming de email falló (normal):", error.message);
  }
}

async function sendOtpEmail(email, code) {
  const transporter = getTransporter();

  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Tu código de acceso RitmoFit",
    text: `Tu código de acceso es: ${code}`,
    html: `<p>Tu código de acceso es: <b>${code}</b></p>`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("📧 Email enviado exitosamente:");
    return info;
  } catch (error) {
    console.error("❌ Error enviando email:", error);

    // Si es error de conexión, warm-up y retry
    if (
      error.code === "ECONNRESET" ||
      error.code === "ESOCKET" ||
      error.code === "ETIMEDOUT"
    ) {
      console.log("🔄 Calentando conexión y reintentando...");
      try {
        await warmUpConnection();
        const retryInfo = await transporter.sendMail(mailOptions);
        console.log(
          "✅ Email enviado en segundo intento:",
          retryInfo.messageId
        );
        return retryInfo;
      } catch (retryError) {
        console.error("❌ Error en reintento:", retryError);
        throw retryError;
      }
    }
    throw error;
  }
}

// Opcional: pre-calentar cuando se inicia el servidor
setTimeout(warmUpConnection, 2000); // Esperar 2 segundos después del inicio

module.exports = { sendOtpEmail };
