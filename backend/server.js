import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import dotenv from 'dotenv';
import { rateLimit } from 'express-rate-limit';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security: Rate Limiting to prevent spam
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 30, // Limit each IP to 30 requests per window
    message: { error: 'Too many requests from this IP, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false,
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '10kb' })); // Protection: Max message length protection

// SMTP Transporter Configuration
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // Gmail App Password
    },
});

// Secure Mail Gateway Route
app.post(['/send-email', '/api/send-email'], limiter, async (req, res) => {
    const { name, email, to, message } = req.body;
    const senderEmail = email || to;

    // Input Validation
    if (!name || !senderEmail || !message) {
        return res.status(400).json({ error: 'All fields (name, email, message) are required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(senderEmail)) {
        return res.status(400).json({ error: 'Invalid email format.' });
    }

    const emailUser = process.env.EMAIL_USER || 'rmugendran2004@gmail.com';
    const personalEmail = process.env.PERSONAL_EMAIL || emailUser || 'rmugendran2004@gmail.com';

    try {
        console.log(`[GATEWAY] Delivering message from ${name} (${senderEmail}) to personal email (${personalEmail})`);

        const mailOptions = {
            from: `"Portfolio Contact" <${emailUser}>`,
            to: personalEmail,
            replyTo: senderEmail,
            subject: `New Message from ${name} via Portfolio`,
            text: `Hello Mugendraraja,

You received a new message from your portfolio contact form.

Sender Name: ${name}
Sender Email: ${senderEmail}

Message:
${message}`,
            html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background-color: #ffffff; color: #1f2937;">
                <div style="border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 20px;">
                    <h2 style="color: #2563eb; margin: 0; font-size: 22px;">New Contact Form Message</h2>
                    <p style="color: #6b7280; margin: 4px 0 0 0; font-size: 14px;">Someone submitted a message on your portfolio</p>
                </div>
                
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                    <tr>
                        <td style="padding: 8px 0; color: #6b7280; font-weight: 600; width: 130px;">Sender Name:</td>
                        <td style="padding: 8px 0; color: #111827; font-weight: bold;">${name}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">Sender Email:</td>
                        <td style="padding: 8px 0; color: #2563eb;"><a href="mailto:${senderEmail}" style="color: #2563eb; text-decoration: underline;">${senderEmail}</a></td>
                    </tr>
                </table>

                <div style="margin-top: 16px; padding: 16px; background-color: #f3f4f6; border-radius: 8px; border-left: 4px solid #2563eb;">
                    <p style="font-weight: 600; color: #374151; margin-top: 0; margin-bottom: 8px;">Message:</p>
                    <p style="white-space: pre-wrap; margin: 0; color: #1f2937; line-height: 1.6;">${message}</p>
                </div>

                <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #9ca3af; text-align: center;">
                    <p style="margin: 0;">Hit "Reply" in your email client to respond directly to <strong>${name}</strong> (${senderEmail}).</p>
                </div>
            </div>
            `
        };

        await transporter.sendMail(mailOptions);

        console.log(`[GATEWAY] Transmission successful to ${personalEmail}`);
        res.status(200).json({ message: 'Message sent successfully' });
    } catch (error) {
        console.error('[GATEWAY] Error sending email:', error);
        res.status(500).json({ error: 'Failed to send message. Please try again later.' });
    }
});

// Health Check
app.get('/health', (req, res) => {
    res.status(200).send('SMTP Gateway is operational');
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`[GATEWAY] Enterprise SMTP server running on port ${PORT}`);
});
