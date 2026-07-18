const { createAndSaveOtp } = require("../utils/otp");
const { sendOtpEmail } = require("../utils/mailer");
const Otp = require("../models/modelOtp");
const User = require("../models/modelUser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

function isValidEmail(email) {
  const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  return emailRegex.test(email);
}

// Hasheo los refresh tokens antes de guardarlos
function hashRefreshToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// Creo un nuevo refresh token y su versión hasheada
function generateRefreshToken() {
  const token = crypto.randomBytes(64).toString("hex");
  return { token, hashedToken: hashRefreshToken(token) };
}

// Devuelve solo campos públicos para evitar filtrar info
function sanitizeUser(userDoc) {
  const user = userDoc?.toObject ? userDoc.toObject() : userDoc;
  if (!user) return null;

  return {
    _id: user._id,
    email: user.email,
    name: user.name,
    photo: user.photo,
    verified: user.verified,
    clasesAsistidas: user.clasesAsistidas || [],
    clasesAgendadas: user.clasesAgendadas || [],
  };
}

// Logout: invalida el refreshToken del usuario
const logout = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email es requerido" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    user.refreshToken = undefined;
    await user.save();
    return res.json({ success: true, message: "Sesión cerrada correctamente" });
  } catch (err) {
    console.error("Error en logout:", err);
    return res.status(500).json({ error: "Error cerrando sesión" });
  }
};

// Refrescar JWT usando refreshToken
const refreshToken = async (req, res) => {
  try {
    const { email, refreshToken } = req.body;
    if (!email || !refreshToken) {
      return res
        .status(400)
        .json({ error: "Email y refreshToken son requeridos" });
    }
    const user = await User.findOne({ email });
    if (!user || !user.refreshToken) {
      return res.status(401).json({ error: "Refresh token inválido" });
    }
    const hashedIncoming = hashRefreshToken(refreshToken);
    if (user.refreshToken !== hashedIncoming) {
      return res.status(401).json({ error: "Refresh token inválido" });
    }
    const { token: newRefreshToken, hashedToken } = generateRefreshToken();
    user.refreshToken = hashedToken;
    await user.save();
    const token = jwt.sign(
      { userId: user._id, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    return res.json({ success: true, token, refreshToken: newRefreshToken });
  } catch (err) {
    console.error("Error en refreshToken:", err);
    return res.status(500).json({ error: "Error refrescando token" });
  }
};

// Registro de usuario nuevo
const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res
        .status(400)
        .json({ error: "Email, nombre y contraseña son requeridos" });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Formato de email inválido" });
    }
    let user = await User.findOne({ email });
    if (user && user.verified) {
      return res.status(409).json({ error: "El usuario ya existe." });
    }
    if (!user) {
      const hashedPassword = await bcrypt.hash(password, 10);
      user = new User({
        email,
        name,
        password: hashedPassword,
        verified: false,
      });
      await user.save();
    }
    const code = await createAndSaveOtp(email);
    await sendOtpEmail(email, code);
    return res.json({ success: true, message: "Usuario creado. OTP enviado." });
  } catch (err) {
    console.error("❌ Error en registro:", err.message);
    console.error("Stack trace:", err.stack);
    return res.status(500).json({
      error: "Error en el registro",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

// Validar OTP y verificar usuario
const validateOtp = async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ error: "Email y código son requeridos" });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Formato de email inválido" });
    }
    const otp = await Otp.findOne({ email, code, used: false });
    if (!otp) {
      return res.status(400).json({ error: "Código inválido" });
    }
    if (otp.expiresAt < new Date()) {
      return res.status(400).json({ error: "Código expirado" });
    }
    let user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    user.verified = true;
    const { token: refreshToken, hashedToken } = generateRefreshToken();
    user.refreshToken = hashedToken;
    await user.save();
    otp.used = true;
    await otp.save();
    const token = jwt.sign(
      { userId: user._id, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    return res.json({
      success: true,
      user: sanitizeUser(user),
      token,
      refreshToken,
    });
  } catch (err) {
    console.error("Error validando OTP:", err);
    return res.status(500).json({ error: "Error validando OTP" });
  }
};

// Login de usuario existente
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email y contraseña son requeridos" });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Formato de email inválido" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(401)
        .json({ error: "Usuario o contraseña incorrectos" });
    }
    if (!user.verified) {
      return res.status(403).json({ error: "Cuenta no verificada" });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res
        .status(401)
        .json({ error: "Usuario o contraseña incorrectos" });
    }
    const token = jwt.sign(
      { userId: user._id, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    const { token: refreshToken, hashedToken } = generateRefreshToken();
    user.refreshToken = hashedToken;
    await user.save();
    return res.json({
      success: true,
      user: sanitizeUser(user),
      token,
      refreshToken,
    });
  } catch (err) {
    console.error("❌ Error en login:", err.message);
    console.error("Stack trace:", err.stack);
    return res.status(500).json({
      error: "Error en el login",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

// Endpoint para reenviar OTP si el usuario no está verificado
const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email es requerido" });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Formato de email inválido" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    if (user.verified) {
      return res.status(400).json({ error: "El usuario ya está verificado" });
    }
    const code = await createAndSaveOtp(email);
    await sendOtpEmail(email, code);
    return res.json({ success: true, message: "OTP reenviado" });
  } catch (err) {
    console.error("Error reenviando OTP:", err);
    return res.status(500).json({ error: "Error reenviando OTP" });
  }
};

// Solicitar reseteo de contraseña (envía OTP al email)
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email es requerido" });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Formato de email inválido" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    const code = await createAndSaveOtp(email);
    await sendOtpEmail(email, code);
    return res.json({
      success: true,
      message: "OTP enviado al email para resetear contraseña",
    });
  } catch (err) {
    console.error("Error en forgotPassword:", err);
    return res
      .status(500)
      .json({ error: "Error solicitando reseteo de contraseña" });
  }
};

// Resetear contraseña usando OTP
const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res
        .status(400)
        .json({ error: "Email, código y nueva contraseña son requeridos" });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Formato de email inválido" });
    }
    const otp = await Otp.findOne({ email, code, used: false });
    if (!otp) {
      return res.status(400).json({ error: "Código inválido" });
    }
    if (otp.expiresAt < new Date()) {
      return res.status(400).json({ error: "Código expirado" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    // Al resetear contraseña, genero un refresh token nuevo
    const { token: refreshToken, hashedToken } = generateRefreshToken();
    user.refreshToken = hashedToken;
    await user.save();
    otp.used = true;
    await otp.save();
    return res.json({
      success: true,
      message: "Contraseña actualizada correctamente",
      refreshToken,
    });
  } catch (err) {
    console.error("Error en resetPassword:", err);
    return res.status(500).json({ error: "Error reseteando contraseña" });
  }
};

module.exports = {
  register,
  validateOtp,
  login,
  resendOtp,
  forgotPassword,
  resetPassword,
  refreshToken,
  logout,
};
