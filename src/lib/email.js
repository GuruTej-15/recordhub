import nodemailer from "nodemailer";

let cachedTransporter = null;

export function isEmailConfigured() {
  return Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
}

function getTransporter() {
  if (cachedTransporter) {
    return cachedTransporter;
  }

  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    throw new Error("Email service is not configured");
  }

  cachedTransporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  return cachedTransporter;
}

function getAppName() {
  return process.env.NEXT_PUBLIC_APP_NAME || "RecordHub";
}

function buildPasswordResetEmailHtml({ otp, expiryMinutes, appName }) {
  const currentYear = new Date().getFullYear();
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          @media (max-width: 600px) {
            .container { padding: 16px !important; }
            .card { max-width: 100% !important; margin: 20px auto !important; }
            .content { padding: 24px 20px !important; }
            .otp-box { font-size: 24px !important; padding: 16px 12px !important; letter-spacing: 4px !important; }
            h2 { font-size: 20px !important; }
            h3 { font-size: 16px !important; }
          }
        </style>
      </head>
      <body style="margin:0;padding:0;background:#f9fafb;font-family:Arial,Helvetica,sans-serif;">
        <div class="container" style="padding:40px 16px;background:#f9fafb;min-height:100vh;">
          <!-- Card Container -->
          <div class="card" style="max-width:480px;margin:40px auto;background:#ffffff;border-radius:8px;border:1px solid #e5e7eb;overflow:hidden;">
            
            <!-- Header with Logo -->
            <div style="text-align:center;padding:30px 30px 20px;border-bottom:1px solid #f3f4f6;">
              <div style="width:48px;height:48px;margin:0 auto 16px;border-radius:14px;background:linear-gradient(135deg,#6366f1 0%,#08b6d4 100%);color:#ffffff;font-size:19px;font-weight:700;line-height:48px;text-align:center;font-family:Arial,Helvetica,sans-serif;letter-spacing:0.04em;">RH</div>
              <h2 style="margin:0;color:#111827;font-size:22px;font-weight:600;">${appName}</h2>
            </div>

            <!-- Main Content -->
            <div class="content" style="padding:30px;">
              
              <!-- Title -->
              <h3 style="color:#111827;margin:0 0 16px;font-size:18px;font-weight:600;">Password Reset Code</h3>

              <!-- Message -->
              <p style="color:#374151;font-size:14px;line-height:1.6;margin:0 0 24px;">
                We received a request to reset your password for your ${appName} account. Use the verification code below to proceed.
              </p>

              <!-- OTP Box -->
              <div style="text-align:center;margin:28px 0;">
                <span class="otp-box" style="display:inline-block;font-size:28px;font-weight:bold;letter-spacing:6px;color:#111827;background:#f3f4f6;padding:12px 20px;border-radius:6px;font-family:'Courier New',monospace;line-height:1;">
                  ${otp}
                </span>
              </div>

              <!-- Expiry -->
              <p style="color:#6b7280;font-size:13px;margin:0 0 24px;text-align:center;">
                <strong>This code will expire in ${expiryMinutes} minutes</strong>
              </p>

              <!-- Divider -->
              <hr style="margin:24px 0;border:none;border-top:1px solid #e5e7eb;"/>

              <!-- Security Message -->
              <p style="color:#6b7280;font-size:12px;line-height:1.6;margin:0;">
                If you did not request a password reset, you can safely ignore this email. For security reasons, <strong>do not share this code</strong> with anyone.
              </p>

              <!-- Footer -->
              <p style="color:#9ca3af;font-size:11px;margin:24px 0 0;text-align:center;border-top:1px solid #f3f4f6;padding-top:16px;">
                © ${currentYear} ${appName}. All rights reserved.
              </p>

            </div>
          </div>
        </div>
      </body>
    </html>
  `;
}

export async function sendPasswordResetOtpEmail({ to, otp, expiryMinutes }) {
  const transporter = getTransporter();
  const appName = getAppName();
  const fromAddress = `"${appName}" <${process.env.EMAIL_USER}>`;

  await transporter.sendMail({
    from: fromAddress,
    to,
    subject: `${appName} Password Reset Code`,
    html: buildPasswordResetEmailHtml({ otp, expiryMinutes, appName }),
    text: `${appName} Password Reset Code: ${otp}. This code will expire in ${expiryMinutes} minutes. If you did not request a password reset, you can safely ignore this email.`,
  });
}