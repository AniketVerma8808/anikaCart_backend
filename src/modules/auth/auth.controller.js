import * as authService from "./auth.service.js";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/apiResponse.js";
import { userDTO } from "./auth.dto.js";
import { setTokens } from "../../utils/setCookies.js";
import User from "./auth.model.js";

// ================= REGISTER =================
export const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);

  res
    .status(201)
    .json(new ApiResponse(201, userDTO(user), "Registered Successfully"));
});

// ================= LOGIN =================
export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(
    req.body.email,
    req.body.password,
  );

  setTokens(res, accessToken, refreshToken);

  res.status(200).json(new ApiResponse(200, userDTO(user), "Login Success"));
});

export const getMe = asyncHandler(async (req, res) => {
  if (!req.user?.id) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  const user = await User.findById(req.user.id);

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "User not found",
    });
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});

// ================= REFRESH =================
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) throw new Error("No refresh token");

  const { newAccess, newRefresh } = await authService.rotateRefreshToken(token);

  setTokens(res, newAccess, newRefresh);

  res.status(200).json(new ApiResponse(200, null, "Token refreshed"));
});

// ================= LOGOUT =================
export const logout = asyncHandler(async (req, res) => {
  if (req.user?.id) {
    const user = await User.findById(req.user.id).select("+refreshToken");

    if (user) {
      user.refreshToken = null;
      await user.save();
    }
  }

  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");

  res.status(200).json(new ApiResponse(200, null, "Logged out successfully"));
});

// ================= PASSWORD =================
export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.sendOtp(req.body.email);

  res.status(200).json(new ApiResponse(200, null, "OTP Sent"));
});

export const verifyOtp = asyncHandler(async (req, res) => {
  await authService.verifyOtp(req.body.email, req.body.otp);

  res.status(200).json(new ApiResponse(200, null, "OTP Verified"));
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body.email, req.body.password);

  res.status(200).json(new ApiResponse(200, null, "Password Reset"));
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(
    req.user.id,
    req.body.oldPassword,
    req.body.newPassword,
  );

  res.status(200).json(new ApiResponse(200, null, "Password Changed"));
});
