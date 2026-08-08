import { EventEmitter } from "events";
import confirmEmailTemplate from "../../service/codeTemplite.js";
import forgotPasswordTemplate from "../../service/otp.templite.js";
import { sendEmail } from "../../service/modemailer.js";

export const emitter = new EventEmitter();

export async function sendVerificationEmail({ email, code, userName }) {
  return sendEmail({
    to: email,
    subject: "Email Verification",
    html: confirmEmailTemplate({ code, userName: userName || "user" }),
  });
}

export async function sendResetPasswordEmail({ email, code, otp, userName }) {
  return sendEmail({
    to: email,
    subject: "Password Reset",
    html: forgotPasswordTemplate({
      code: code ?? otp,
      userName: userName || "user",
    }),
  });
}

emitter.on("sendEmail", async (data) => {
  try {
    await sendVerificationEmail(data);
  } catch (err) {
    console.error("sendEmail event failed:", err.message);
  }
});

emitter.on("forgetPassword", async (data) => {
  try {
    await sendResetPasswordEmail(data);
  } catch (err) {
    console.error("forgetPassword event failed:", err.message);
  }
});
