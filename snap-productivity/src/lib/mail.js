import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false
  }
});

export async function sendVerificationEmail(email, code) {
  console.log(`[MAIL] Mencoba mengirim kode ${code} ke ${email} via Gmail...`);

  try {
    const mailOptions = {
      from: `"SNAP Productivity" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Verify Your Account - SNAP",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #080812; color: #f0f2ff;">
          <h1 style="color: #a78bfa; text-align: center;">Welcome to SNAP</h1>
          <p style="font-size: 16px; line-height: 1.6;">Hello,</p>
          <p style="font-size: 16px; line-height: 1.6;">Thank you for registering at SNAP. To complete your registration, please use the verification code below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <span style="font-size: 32px; font-weight: 800; letter-spacing: 4px; padding: 12px 24px; background: rgba(139,92,246,0.1); border: 2px solid #7c3aed; border-radius: 8px; color: #fff;">
              ${code}
            </span>
          </div>
          <p style="font-size: 14px; color: #94a3b8; text-align: center;">This code will expire in 24 hours.</p>
          <hr style="border: 0; border-top: 1px solid #1e293b; margin: 30px 0;" />
          <p style="font-size: 12px; color: #64748b; text-align: center;">If you didn't request this email, you can safely ignore it.</p>
        </div>
      `,
    };

    const response = await transporter.sendMail(mailOptions);
    console.log("[MAIL SUCCESS] Email terkirim via Gmail!");
    return { success: true, data: response };
  } catch (error) {
    console.error("[MAIL CRITICAL ERROR] Gagal total:", error.message);
    return { success: false, error: error.message };
  }
}

export async function sendResetPasswordEmail(email, code) {
  console.log(`[MAIL] Mencoba mengirim kode reset password ${code} ke ${email} via Gmail...`);

  try {
    const mailOptions = {
      from: `"SNAP Productivity" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Reset Your Password - SNAP",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #080812; color: #f0f2ff;">
          <h1 style="color: #f87171; text-align: center;">Reset Password</h1>
          <p style="font-size: 16px; line-height: 1.6;">Hello,</p>
          <p style="font-size: 16px; line-height: 1.6;">We received a request to reset your password. Please use the verification code below to proceed:</p>
          <div style="text-align: center; margin: 30px 0;">
            <span style="font-size: 32px; font-weight: 800; letter-spacing: 4px; padding: 12px 24px; background: rgba(248,113,113,0.1); border: 2px solid #ef4444; border-radius: 8px; color: #fff;">
              ${code}
            </span>
          </div>
          <p style="font-size: 14px; color: #94a3b8; text-align: center;">This code will expire in 1 hour.</p>
          <hr style="border: 0; border-top: 1px solid #1e293b; margin: 30px 0;" />
          <p style="font-size: 12px; color: #64748b; text-align: center;">If you didn't request a password reset, please secure your account immediately.</p>
        </div>
      `,
    };

    const response = await transporter.sendMail(mailOptions);
    console.log("[MAIL SUCCESS] Email reset terkirim!");
    return { success: true, data: response };
  } catch (error) {
    console.error("[MAIL ERROR] Gagal kirim email reset:", error.message);
    return { success: false, error: error.message };
  }
}
