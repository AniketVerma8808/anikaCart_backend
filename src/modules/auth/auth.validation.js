import Joi from "joi";

// common fields reuse (DRY)
const email = Joi.string().email().required();

const password = Joi.string()
  .min(6)
  .max(20)
  // .pattern(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]/) // at least 1 letter + number
  .required()
  .messages({
    "string.pattern.base":
      "Password must contain at least 1 letter and 1 number",
  });

const phone = Joi.string()
  .pattern(/^[0-9]{10}$/)
  .optional()
  .messages({
    "string.pattern.base": "Phone must be 10 digits",
  });

// ================= REGISTER =================
export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email,
  password,
  phone,
});

// ================= LOGIN =================
export const loginSchema = Joi.object({
  email,
  password: Joi.string().required(),
});

// ================= RESET PASSWORD =================
export const resetPasswordSchema = Joi.object({
  email,
  password,
});

// ================= OTP VERIFY =================
export const otpSchema = Joi.object({
  email,
  otp: Joi.string().length(6).required(),
});
