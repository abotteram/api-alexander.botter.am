import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.zoho.eu",
  port: 465,
  secure: true, // TLS from the start (port 465)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export default async (email, message, name) => {
  const info = await transporter.sendMail({
    from: '"Alexander Botteram" <noreply@toodles.botter.am>',
    to: "alexander@botter.am",
    replyTo: email,
    subject: "Bericht ontvangen op alexander.botter.am",
    text: `Van ${name}(${email}):\n\n${message}`,
  });

  console.log("Message sent: %s", info.messageId);
};
