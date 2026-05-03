const isProd = process.env.NODE_ENV === "production";

export const setTokens = (res, accessToken, refreshToken) => {
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/", // ✅ IMPORTANT
    maxAge: 15 * 60 * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/", // ✅ IMPORTANT
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};
