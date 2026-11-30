import z from 'zod';

export const sendOtpEmailSchema = z.object({
  email: z
    .email('Please Provide a Valid email')
    .trim()
    .toLowerCase()
    .min(3, 'Email address is too short')
    .max(254, 'Email address is too long'),
  otp : z
    .string({error:"Otp is required"})
    .trim()
    .regex(/^\d{6}$/,"OTP must be exactly 6 digits"),
 expiresInMinutes : z
    .number({ error: "Expiration time must be a number" })
    .min(1, "Expiration time must be at least 1 minute")
    .max(60, "Expiration time cannot exceed 60 minutes")
});
