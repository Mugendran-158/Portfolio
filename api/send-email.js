import nodemailer from 'nodemailer';

export default async function handler(req, res) {
    // Enable CORS for Vercel Serverless Function
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { name, to, message } = req.body || {};

    // Validation
    if (!name || !to || !message) {
        return res.status(400).json({ error: 'All fields (name, to, message) are required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(to)) {
        return res.status(400).json({ error: 'Invalid recipient email format.' });
    }

    const emailUser = process.env.EMAIL_USER || 'rmugendran2004@gmail.com';
    const emailPass = process.env.EMAIL_PASS || 'ilqa zkep cgin acdd';

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: emailUser,
            pass: emailPass,
        },
    });

    try {
        const mailOptions = {
            from: `"Portfolio Gateway" <${emailUser}>`,
            to: to,
            subject: 'Message from Mugendraraja',
            text: `Hello,\n\nYou received a message from Mugendraraja's portfolio.\n\nSender Name: ${name}\n\nMessage:\n${message}`,
            html: `
            <div style="font-family: sans-serif; padding: 20px; color: #333;">
                <h2 style="color: #2563eb;">Institutional Message Gateway</h2>
                <p>Hello,</p>
                <p>You received a message from <strong>Mugendraraja's portfolio</strong>.</p>
                <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
                <p><strong>Sender Name:</strong> ${name}</p>
                <p><strong>Message:</strong></p>
                <blockquote style="border-left: 4px solid #2563eb; padding-left: 15px; font-style: italic;">
                    ${message}
                </blockquote>
                <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
                <p style="font-size: 12px; color: #999;">This email was sent via the secure Mugendraraja Portfolio SMTP Gateway.</p>
            </div>
            `,
        };

        await transporter.sendMail(mailOptions);
        return res.status(200).json({ message: 'Message sent successfully' });
    } catch (error) {
        console.error('Error sending email:', error);
        return res.status(500).json({ error: 'Failed to send message. Please try again later.' });
    }
}
