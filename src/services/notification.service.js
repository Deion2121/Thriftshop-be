import nodemailer from 'nodemailer';

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_SECURE = String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const SMTP_FROM = process.env.SMTP_FROM || SMTP_USER || 'no-reply@example.com';

const transporter = (SMTP_HOST && SMTP_USER && SMTP_PASS)
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_SECURE,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  : null;

const isEnabled = () => Boolean(transporter);

if (!isEnabled()) {
  console.warn('[mailer] SMTP is not configured. Emails will not be sent. Set SMTP_HOST, SMTP_USER, SMTP_PASS in .env');
}

export const sendMail = async ({ to, subject, text, html }) => {
  if (!isEnabled()) {
    const logData = { to, subject, text, html };
    console.info('[mailer] skipped sending - SMTP not configured', logData);
    return { accepted: [], rejected: [], pending: [] };
  }

  return transporter.sendMail({
    from: SMTP_FROM,
    to,
    subject,
    text,
    html,
  });
};

export const sendOrderConfirmation = async ({ to, orderNumber, total }) => {
  const subject = `Order confirmation ${orderNumber}`;
  const text = `Your order ${orderNumber} has been placed. Total: PHP ${Number(total || 0).toLocaleString()}.`;
  const html = `<p>Your order <b>${orderNumber}</b> has been placed.</p><p>Total: <b>PHP ${Number(total || 0).toLocaleString()}</b></p>`;

  return sendMail({ to, subject, text, html });
};

export const sendOrderStatusUpdate = async ({ to, orderNumber, status }) => {
  const subject = `Order update ${orderNumber}`;
  const text = `Order ${orderNumber} status is now ${status}.`;
  const html = `<p>Order <b>${orderNumber}</b> status is now <b>${status}</b>.</p>`;

  return sendMail({ to, subject, text, html });
};
