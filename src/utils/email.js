// Emails are sent through Resend's HTTPS API. Render's free instances block
// outbound SMTP (ports 25/465/587), so an SMTP transport cannot be used there.
//
// Env:
//   RESEND_API_KEY  required to send anything
//   EMAIL_FROM      sender, e.g. "Pagar <noreply@your-domain>". Defaults to
//                   Resend's test sender, which can only deliver to the
//                   email address of the Resend account owner.
//   FRONTEND_URL    public origin of the frontend, used in links
//
// Outside production a missing RESEND_API_KEY is not an error: the email is
// only logged (the reset link included), so the local demo works offline.

const RESEND_API_URL = 'https://api.resend.com/emails';
const DEFAULT_FROM = 'Pagar <onboarding@resend.dev>';
const REQUEST_TIMEOUT_MS = 10000;

const escapeHtml = (value) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const getFrontendUrl = () => (process.env.FRONTEND_URL || '').replace(/\/+$/, '');

/** Sends an email. Resolves to false when it was only logged (see above). */
const sendEmail = async ({ to, subject, html }) => {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
        if (process.env.NODE_ENV !== 'production') {
            console.log(`[email] RESEND_API_KEY is not set, not sending "${subject}" to ${[].concat(to).join(', ')}`);
            return false;
        }
        throw new Error('RESEND_API_KEY is not set');
    }

    const response = await fetch(RESEND_API_URL, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            from: process.env.EMAIL_FROM || DEFAULT_FROM,
            to: Array.isArray(to) ? to : [to],
            subject,
            html,
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
        const detail = await response.text().catch(() => '');
        throw new Error(`Resend API responded ${response.status} ${detail}`.trim());
    }

    return true;
};

const sendNewRegistrationEmail = async (adminEmails, newUser) => {
    try {
        const sent = await sendEmail({
            to: adminEmails,
            subject: "Announcement: New Account Registration Needed Approval",
            html: `
            <h3>New Registration</h3>
            <p>There is new account with this detail that waiting for approval:</p>
            <ul>
                <li>Name: ${escapeHtml(newUser.name)}</li>
                <li>Role: ${escapeHtml(newUser.role)}</li>
                <li>Email: ${escapeHtml(newUser.email)}</li>
            </ul>
            <p>Please login to dashboard Admin for verification.</p>
        `,
        });
        if (sent) console.log(`Notification email sent to Admins`);
    } catch (err) {
        throw new Error(`Failed to send email: ${err.message}`);
    }
};

const sendApprovalEmail = async (userEmail, userName, adminEmail) => {
    try {
        const sent = await sendEmail({
            to: userEmail,
            subject: "Congratulations! Your account is approved",
            html: `
            <h2>Hello, ${escapeHtml(userName)}!</h2>
            <p>You account is <b>approved</b>.</p>
            <p>Now please login and try using our website.</p>
            <br>
            <p><small>Approved by Admin: ${escapeHtml(adminEmail)}</small></p>
        `,
        });
        if (sent) console.log(`Approval email sent to ${userEmail}`);
    } catch (err) {
        throw new Error(`Failed to send email: ${err.message}`);
    }
};

const sendResetLink = async (email, resetToken) => {
    // Matches the frontend route /auth/reset-kata-sandi/[token].
    const resetLink = `${getFrontendUrl()}/auth/reset-kata-sandi/${encodeURIComponent(resetToken)}`;

    try {
        const sent = await sendEmail({
            to: email,
            subject: "Password Reset Link",
            html: `
            <p>You asked to reset password.</p>
            <p>This link is used to reset your password:</p>
            <a href="${escapeHtml(resetLink)}">Reset Password</a>
            <p>This link valid for 1 hour.</p>
        `,
        });
        if (sent) {
            console.log(`Reset link has been sent to ${email}`);
        } else {
            console.log(`[email] Reset link for ${email}: ${resetLink}`);
        }
    } catch (err) {
        throw new Error(`Failed to send email: ${err.message}`);
    }
};

module.exports = {
    sendNewRegistrationEmail,
    sendApprovalEmail,
    sendResetLink
};
