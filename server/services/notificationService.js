import Notification from '../models/Notification.js';
import { sendEmail } from './emailService.js';

export const createNotification = async ({
  recipientId,
  recipientEmail,
  title,
  message,
  type = 'system',
  link = '',
  sendEmailAlert = false,
}) => {
  const notification = await Notification.create({
    recipient: recipientId,
    title,
    message,
    type,
    link,
  });

  if (sendEmailAlert && recipientEmail) {
    await sendEmail({
      to: recipientEmail,
      subject: `HireTrack: ${title}`,
      text: message,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1e293b;">
          <h2 style="color: #0f172a;">${title}</h2>
          <p style="line-height: 1.6;">${message}</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="font-size: 12px; color: #64748b;">HireTrack Campus Placement Platform</p>
        </div>
      `,
    });
  }

  return notification;
};
