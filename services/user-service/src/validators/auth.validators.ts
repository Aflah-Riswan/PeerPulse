import z from "zod";

const emailSchema = z.string().trim().email("Invalid Email address");
const passwordRules = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  

export const requestOtpSchema = z.object({
  email: emailSchema
});

export const verifyOtpSchema = z.object({
  email: emailSchema,
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "OTP must be a 6-digit number")
});

export const registerUserSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full Name must be includes atleast 2 letters")
    .max(100, "Full Name Must be at most 100 letters"),
  email: emailSchema,
  password: passwordRules
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid email format"),
  password: z
    .string()
    .min(1, "Password is required"),
});


export const forgotPasswordSchema = z.object({
  email: z.email("Please enter a valid email address").trim().toLowerCase(),
});

export const resetPasswordSchema = z.object({
  email: z.email("Please enter a valid email address").trim().toLowerCase(),
  newPassword: passwordRules,
});

export const verifyResetOtpSchema = verifyOtpSchema;