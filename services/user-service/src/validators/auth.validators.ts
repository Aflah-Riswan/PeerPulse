import z from "zod";

const emailSchema = z.string().trim().email("Invalid Email address");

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
  password: z
    .string()
    .min(6, "Password should be contains atleast 6")
    .max(64, "Password Must be at most 64 characters")
    .regex(/[A-Z]/, "Password should be include at least one Upper letter")
    .regex(/[a-z]/, "Password should be include at least one lower letter")
    .regex(/[0-9]/, "password hsould be include atleast  one digit")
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