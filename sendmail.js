import nodemailer from "nodemailer";

export default async (email, message) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.zoho.eu",
    port: 465,
    secure: true, // use STARTTLS (upgrade connection to TLS after connecting)
    auth: {
      user: process.env.SMTP_USER, // Email
      pass: process.env.SMTP_PASS, // App password
    },
  });

  try {
    const info = await transporter.sendMail({
      from: '"Alexander Botteram" <noreply@toodles.botter.am>', // sender address
      to: "alexander@botter.am", // list of recipients
      subject: "Bericht ontvangen op alexander.botter.am", // subject line
      html: `Van ${email}:\n${message}`,
    });

    console.log("Message sent: %s", info.messageId);
    // Preview URL is only available when using an Ethereal test account
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (err) {
    console.error("Error while sending mail:", err);
  }
}
