import nodemailer from 'nodemailer';

let transporter = null;

const isSmtpConfigured = () => {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_USER !== 'your_smtp_user'
  );
};

const getTransporter = () => {
  if (!isSmtpConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const mailer = getTransporter();
    if (!mailer) {
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Email Simulated] To: ${to} | Subject: ${subject}`);
      }
      return { delivered: false, simulated: true };
    }

    const info = await mailer.sendMail({
      from: process.env.EMAIL_FROM || '"HireTrack Placements" <noreply@hiretrack.io>',
      to,
      subject,
      text,
      html,
    });

    return { delivered: true, messageId: info.messageId };
  } catch (error) {
    if (process.env.NODE_ENV !== 'test') {
      console.error(`[Email Error] Failed sending to ${to}: ${error.message}`);
    }
    return { delivered: false, error: error.message };
  }
};
