import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "sandbox.smtp.mailtrap.io", // Fallback to Mailtrap if not set
  port: process.env.SMTP_PORT || 2525, // Default to 587 if not set
  secure: false,
  auth: {
    user: process.env.SMTP_EMAIL || "ee0e7b090c9816",
    pass: process.env.SMTP_PASSWORD || "c0255b724f6e34",
  },
  // Debugging option to log more details
});

// async..await is not allowed in global scope, must use a wrapper
const sendEmail = async (options) => {
  // send mail with defined transport object
  const message = {
    from: `DevCamper <noreply@devcamper.io>`, // sender address
    to: options.email, // list of receivers
    subject: options.subject, // Subject line
    text: options.message, // plain text body
  };

  const info = await transporter.sendMail(message);

  console.log("Message sent: %s", info.messageId);
  // Message sent: <d786aa62-4e0a-070a-47ed-0b0666549519@ethereal.email>
};

export default sendEmail;
