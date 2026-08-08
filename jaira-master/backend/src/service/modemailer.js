import nodemailer from "nodemailer";
import { loadEnv } from "../config/loadEnv.js";

loadEnv();

const smtpUser = process.env.EMAIL?.trim();
const smtpPass = process.env.PASSWORD?.replace(/\s+/g, "");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  requireTLS: true,
  auth: {
    user: smtpUser,
    pass: smtpPass,
  },
});

export const sendEmail = async ({ to, subject, html, attachments }) => {
  if (!smtpUser || !smtpPass) {
    throw new Error("Missing Gmail SMTP credentials. Set EMAIL and PASSWORD.");
  }

  const info = await transporter.sendMail({
    from: `"TaskFlow" <${smtpUser}>`,
    to,
    subject: subject || "TaskFlow email",
    html: html || "<b>Hello</b>",
    attachments: attachments || [],
  });
  return info.accepted.length > 0;
};
