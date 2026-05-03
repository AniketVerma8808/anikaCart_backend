import User from "./auth.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../utils/generateToken.js";

// ================= REGISTER =================
export const registerUser = async (data) => {
  const email = data.email.toLowerCase();

  const exists = await User.findOne({ email });
  if (exists) throw new Error("User already exists");

  return User.create({ ...data, email });
};

// ================= LOGIN =================
export const loginUser = async (email, password) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password +refreshToken",
  );

  if (!user) throw new Error("Invalid credentials");

  if (user.isLocked) {
    throw new Error("Account locked. Try later");
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    user.loginAttempts += 1;

    if (user.loginAttempts >= 5) {
      user.lockUntil = Date.now() + 15 * 60 * 1000;
    }

    await user.save();
    throw new Error("Invalid credentials");
  }

  // reset attempts
  user.loginAttempts = 0;
  user.lockUntil = undefined;

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  const hashedRefresh = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  user.refreshToken = hashedRefresh;
  await user.save();

  return { user, accessToken, refreshToken };
};

// ================= ROTATE REFRESH TOKEN =================
export const rotateRefreshToken = async (token) => {
  const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

  const user = await User.findById(decoded.id).select(
    "+refreshToken +passwordChangedAt",
  );

  if (!user) throw new Error("User not found");

  if (user.isPasswordChangedAfter(decoded.iat)) {
    throw new Error("Session expired. Login again");
  }

  const hashed = crypto.createHash("sha256").update(token).digest("hex");

  // 🔥 reuse detection
  if (!user.refreshToken || user.refreshToken !== hashed) {
    user.refreshToken = null;
    await user.save();
    throw new Error("Session compromised. Login again");
  }

  const newAccess = generateAccessToken(user);
  const newRefresh = generateRefreshToken(user);

  user.refreshToken = crypto
    .createHash("sha256")
    .update(newRefresh)
    .digest("hex");

  await user.save();

  return { newAccess, newRefresh };
};

// ================= OTP =================
export const sendOtp = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw new Error("User not found");

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  user.otp = await bcrypt.hash(otp, 10);
  user.otpExpire = Date.now() + 5 * 60 * 1000;
  user.isOtpVerified = false;

  await user.save();

  // 👉 integrate email service here
  return otp; // only for dev (remove in prod)
};

// ================= VERIFY OTP =================
export const verifyOtp = async (email, otp) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+otp",
  );

  if (!user || !user.otp) throw new Error("Invalid request");

  const isValid = await bcrypt.compare(otp, user.otp);

  if (!isValid || user.otpExpire < Date.now()) {
    throw new Error("Invalid or expired OTP");
  }

  user.isOtpVerified = true;
  await user.save();
};

// ================= RESET PASSWORD =================
export const resetPassword = async (email, password) => {
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user || !user.isOtpVerified) {
    throw new Error("Unauthorized");
  }

  user.password = password;
  user.otp = undefined;
  user.otpExpire = undefined;
  user.isOtpVerified = false;

  await user.save();
};

// ================= CHANGE PASSWORD =================
export const changePassword = async (userId, oldPass, newPass) => {
  const user = await User.findById(userId).select("+password");

  if (!user) throw new Error("User not found");

  const isMatch = await user.comparePassword(oldPass);
  if (!isMatch) throw new Error("Old password incorrect");

  user.password = newPass;
  await user.save();
};
