import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = process.env.EMAIL_FROM || 'onboarding@resend.dev';
const APP_URL = process.env.APP_URL || 'http://localhost:5173';

// Logo URL - set via environment variable or use deployed frontend URL
const LOGO_URL = process.env.LOGO_URL || `${APP_URL}/Logo%20(1).png`;

interface User {
  id: string;
  email: string;
  name: string;
  verificationToken?: string;
}

// Shared email styles for Ryse Academy branding
const emailStyles = {
  primaryColor: '#82312d',
  primaryDark: '#6b2825',
  gradientStart: '#f5e6e8',
  gradientMid: '#d4bcc4',
  gradientEnd: '#82312d',
  textDark: '#333333',
  textMuted: '#666666',
  textLight: '#999999',
  bgLight: '#faf8f8',
  borderColor: '#e8e0e0',
};

// Reusable email template wrapper
const emailTemplate = (content: string, title: string) => `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="min-height: 100vh;">
      <tr>
        <td align="center" style="padding: 40px 20px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(130, 49, 45, 0.1);">
            ${content}
          </table>

          <!-- Footer -->
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin-top: 24px;">
            <tr>
              <td align="center" style="padding: 0 20px;">
                <p style="font-size: 12px; color: ${emailStyles.textLight}; margin: 0 0 8px 0;">
                  <strong style="color: ${emailStyles.primaryColor};">Grades</strong> · <strong style="color: ${emailStyles.primaryColor};">Grit</strong> · <strong style="color: ${emailStyles.primaryColor};">Guidance</strong>
                </p>
                <p style="font-size: 12px; color: ${emailStyles.textLight}; margin: 0;">
                  © ${new Date().getFullYear()} Ryse Academy. All rights reserved.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

export const emailService = {
  async sendVerificationEmail(user: User & { verificationToken: string }) {
    const verificationUrl = `${APP_URL}/verify-email/${user.verificationToken}`;

    const content = `
      <!-- Header with gradient -->
      <tr>
        <td style="background: linear-gradient(135deg, ${emailStyles.gradientStart} 0%, ${emailStyles.gradientMid} 50%, ${emailStyles.primaryColor} 100%); padding: 40px 30px; text-align: center;">
          <img src="${LOGO_URL}" alt="Ryse Academy" width="60" height="60" style="margin-bottom: 16px; border-radius: 12px;">
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            Welcome to Ryse Academy
          </h1>
        </td>
      </tr>

      <!-- Main Content -->
      <tr>
        <td style="padding: 40px 30px;">
          <h2 style="color: ${emailStyles.textDark}; margin: 0 0 16px 0; font-size: 22px; font-weight: 600;">
            Hi ${user.name},
          </h2>

          <p style="color: ${emailStyles.textMuted}; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">
            Thanks for signing up! You're one step away from joining our community of Physics and Chemistry specialists.
          </p>

          <p style="color: ${emailStyles.textMuted}; font-size: 15px; line-height: 1.6; margin: 0 0 32px 0;">
            Please verify your email address to get started:
          </p>

          <!-- CTA Button -->
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td align="center" style="padding-bottom: 32px;">
                <a href="${verificationUrl}"
                   style="display: inline-block;
                          background: ${emailStyles.primaryColor};
                          color: white;
                          padding: 16px 40px;
                          text-decoration: none;
                          border-radius: 8px;
                          font-weight: 600;
                          font-size: 15px;
                          box-shadow: 0 4px 12px rgba(130, 49, 45, 0.3);
                          transition: background 0.2s;">
                  Verify Email Address
                </a>
              </td>
            </tr>
          </table>

          <!-- Link fallback -->
          <div style="background: ${emailStyles.bgLight}; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
            <p style="color: ${emailStyles.textMuted}; font-size: 13px; margin: 0 0 8px 0;">
              Or copy and paste this link into your browser:
            </p>
            <a href="${verificationUrl}" style="color: ${emailStyles.primaryColor}; font-size: 13px; word-break: break-all; text-decoration: none;">
              ${verificationUrl}
            </a>
          </div>

          <!-- Expiry notice -->
          <p style="color: ${emailStyles.textLight}; font-size: 13px; margin: 0; padding-top: 16px; border-top: 1px solid ${emailStyles.borderColor};">
            This link will expire in 24 hours. If you didn't create an account with Ryse Academy, you can safely ignore this email.
          </p>
        </td>
      </tr>
    `;

    try {
      const { data, error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: user.email,
        subject: 'Verify Your Email - Ryse Academy',
        html: emailTemplate(content, 'Verify Your Email'),
      });

      if (error) {
        console.error('Resend error:', error);
        throw new Error(`Failed to send email: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Email service error:', error);
      throw error;
    }
  },

  async sendWelcomeEmail(user: User) {
    const content = `
      <!-- Header with gradient -->
      <tr>
        <td style="background: linear-gradient(135deg, ${emailStyles.gradientStart} 0%, ${emailStyles.gradientMid} 50%, ${emailStyles.primaryColor} 100%); padding: 40px 30px; text-align: center;">
          <img src="${LOGO_URL}" alt="Ryse Academy" width="60" height="60" style="margin-bottom: 16px; border-radius: 12px;">
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            You're All Set!
          </h1>
        </td>
      </tr>

      <!-- Main Content -->
      <tr>
        <td style="padding: 40px 30px;">
          <h2 style="color: ${emailStyles.textDark}; margin: 0 0 16px 0; font-size: 22px; font-weight: 600;">
            Hi ${user.name},
          </h2>

          <p style="color: ${emailStyles.textMuted}; font-size: 15px; line-height: 1.6; margin: 0 0 24px 0;">
            Your email has been verified successfully! Welcome to the Ryse Academy community.
          </p>

          <!-- What's Next Section -->
          <div style="background: ${emailStyles.bgLight}; border-radius: 12px; padding: 24px; margin-bottom: 32px; border-left: 4px solid ${emailStyles.primaryColor};">
            <h3 style="color: ${emailStyles.primaryColor}; margin: 0 0 16px 0; font-size: 16px; font-weight: 600;">
              What's Next?
            </h3>
            <ul style="color: ${emailStyles.textMuted}; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
              <li>Complete your profile to get personalised recommendations</li>
              <li>Browse our specialist Physics and Chemistry tutors</li>
              <li>Book your first small-group tutoring session</li>
            </ul>
          </div>

          <!-- CTA Button -->
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td align="center" style="padding-bottom: 24px;">
                <a href="${APP_URL}/dashboard"
                   style="display: inline-block;
                          background: ${emailStyles.primaryColor};
                          color: white;
                          padding: 16px 40px;
                          text-decoration: none;
                          border-radius: 8px;
                          font-weight: 600;
                          font-size: 15px;
                          box-shadow: 0 4px 12px rgba(130, 49, 45, 0.3);">
                  Go to Dashboard
                </a>
              </td>
            </tr>
          </table>

          <p style="color: ${emailStyles.textLight}; font-size: 13px; margin: 0; text-align: center;">
            If you have any questions, feel free to reach out to our support team.
          </p>
        </td>
      </tr>
    `;

    try {
      const { data, error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: user.email,
        subject: 'Welcome to Ryse Academy!',
        html: emailTemplate(content, 'Welcome!'),
      });

      if (error) {
        console.error('Resend error:', error);
        throw new Error(`Failed to send email: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Email service error:', error);
      throw error;
    }
  },

  async sendPasswordResetEmail(user: User & { resetToken: string }) {
    const resetUrl = `${APP_URL}/reset-password/${user.resetToken}`;

    const content = `
      <!-- Header with gradient -->
      <tr>
        <td style="background: linear-gradient(135deg, ${emailStyles.gradientStart} 0%, ${emailStyles.gradientMid} 50%, ${emailStyles.primaryColor} 100%); padding: 40px 30px; text-align: center;">
          <img src="${LOGO_URL}" alt="Ryse Academy" width="60" height="60" style="margin-bottom: 16px; border-radius: 12px;">
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            Password Reset
          </h1>
        </td>
      </tr>

      <!-- Main Content -->
      <tr>
        <td style="padding: 40px 30px;">
          <h2 style="color: ${emailStyles.textDark}; margin: 0 0 16px 0; font-size: 22px; font-weight: 600;">
            Hi ${user.name},
          </h2>

          <p style="color: ${emailStyles.textMuted}; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">
            We received a request to reset your password. Click the button below to create a new password:
          </p>

          <!-- CTA Button -->
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td align="center" style="padding: 24px 0;">
                <a href="${resetUrl}"
                   style="display: inline-block;
                          background: ${emailStyles.primaryColor};
                          color: white;
                          padding: 16px 40px;
                          text-decoration: none;
                          border-radius: 8px;
                          font-weight: 600;
                          font-size: 15px;
                          box-shadow: 0 4px 12px rgba(130, 49, 45, 0.3);">
                  Reset Password
                </a>
              </td>
            </tr>
          </table>

          <!-- Link fallback -->
          <div style="background: ${emailStyles.bgLight}; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
            <p style="color: ${emailStyles.textMuted}; font-size: 13px; margin: 0 0 8px 0;">
              Or copy and paste this link into your browser:
            </p>
            <a href="${resetUrl}" style="color: ${emailStyles.primaryColor}; font-size: 13px; word-break: break-all; text-decoration: none;">
              ${resetUrl}
            </a>
          </div>

          <!-- Warning -->
          <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
            <p style="color: #dc2626; font-size: 14px; font-weight: 600; margin: 0;">
              This link will expire in 1 hour.
            </p>
          </div>

          <p style="color: ${emailStyles.textLight}; font-size: 13px; margin: 0; padding-top: 16px; border-top: 1px solid ${emailStyles.borderColor};">
            If you didn't request a password reset, please ignore this email or contact support if you have concerns.
          </p>
        </td>
      </tr>
    `;

    try {
      const { data, error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: user.email,
        subject: 'Reset Your Password - Ryse Academy',
        html: emailTemplate(content, 'Reset Your Password'),
      });

      if (error) {
        console.error('Resend error:', error);
        throw new Error(`Failed to send email: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Email service error:', error);
      throw error;
    }
  },
  /**
   * Send invoice created notification to student
   */
  async sendInvoiceNotification(
    studentEmail: string,
    studentName: string,
    details: {
      termName: string;
      courseName: string;
      amount: number;
      dueDate: Date;
      stripeInvoiceUrl?: string;
    }
  ) {
    const amountFormatted = (details.amount / 100).toFixed(2);
    const dueDateFormatted = details.dueDate.toLocaleDateString('en-AU', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    await resend.emails.send({
      from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
      to: studentEmail,
      subject: `Invoice for ${details.termName} - ${details.courseName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Invoice for ${details.termName}</h2>
          
          <p>Hi ${studentName},</p>
          
          <p>Thank you for completing your trial lessons! We're excited to continue your learning journey with us.</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Invoice Details</h3>
            <p><strong>Course:</strong> ${details.courseName}</p>
            <p><strong>Term:</strong> ${details.termName}</p>
            <p><strong>Amount Due:</strong> $${amountFormatted} AUD</p>
            <p><strong>Due Date:</strong> ${dueDateFormatted}</p>
          </div>
          
          ${details.stripeInvoiceUrl ? `
            <p>
              <a href="${details.stripeInvoiceUrl}" 
                 style="background-color: #4CAF50; color: white; padding: 12px 24px; 
                        text-decoration: none; border-radius: 4px; display: inline-block;">
                View & Pay Invoice
              </a>
            </p>
          ` : ''}
          
          <p>If you have any questions, please don't hesitate to contact us.</p>
          
          <p>Best regards,<br>
          ${process.env.FROM_NAME}</p>
        </div>
      `,
    });
  },

  /**
   * Send payment received confirmation to student
   */
  async sendPaymentConfirmation(
    studentEmail: string,
    studentName: string,
    details: {
      termName: string;
      courseName: string;
      amount: number;
      paidDate: Date;
    }
  ) {
    const amountFormatted = (details.amount / 100).toFixed(2);
    const paidDateFormatted = details.paidDate.toLocaleDateString('en-AU', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    await resend.emails.send({
      from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
      to: studentEmail,
      subject: `Payment Confirmed - ${details.termName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4CAF50;">✓ Payment Received</h2>
          
          <p>Hi ${studentName},</p>
          
          <p>We've received your payment. Thank you!</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Payment Details</h3>
            <p><strong>Course:</strong> ${details.courseName}</p>
            <p><strong>Term:</strong> ${details.termName}</p>
            <p><strong>Amount Paid:</strong> $${amountFormatted} AUD</p>
            <p><strong>Payment Date:</strong> ${paidDateFormatted}</p>
          </div>
          
          <p>You're all set for the term. We look forward to seeing you in class!</p>
          
          <p>Best regards,<br>
          ${process.env.FROM_NAME}</p>
        </div>
      `,
    });
  },

  /**
   * Send trial lesson reminder to student
   */
  async sendTrialReminderToStudent(
    studentEmail: string,
    studentName: string,
    details: {
      courseName: string;
      lessonsCompleted: number;
      lessonsRemaining: number;
    }
  ) {
    await resend.emails.send({
      from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
      to: studentEmail,
      subject: `Trial Lesson Progress - ${details.courseName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Trial Lesson Update</h2>
          
          <p>Hi ${studentName},</p>
          
          <p>You've completed ${details.lessonsCompleted} of your 2 free trial lessons for ${details.courseName}.</p>
          
          <div style="background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0;">
            <p style="margin: 0;"><strong>Remaining trial lessons:</strong> ${details.lessonsRemaining}</p>
            <p style="margin: 10px 0 0 0;">After your trial period, you'll receive an invoice for the full term.</p>
          </div>
          
          <p>We hope you're enjoying the classes!</p>
          
          <p>Best regards,<br>
          ${process.env.FROM_NAME}</p>
        </div>
      `,
    });
  },

  /**
   * Notify admin when invoice is created
   */
  async notifyAdminInvoiceCreated(details: {
    studentName: string;
    studentEmail: string;
    courseName: string;
    termName: string;
    amount: number;
  }) {
    const amountFormatted = (details.amount / 100).toFixed(2);

    await resend.emails.send({
      from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
      to: process.env.ADMIN_EMAIL!,
      subject: `Invoice Created - ${details.studentName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">New Invoice Created</h2>
          
          <p>An invoice has been automatically generated:</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px;">
            <p><strong>Student:</strong> ${details.studentName} (${details.studentEmail})</p>
            <p><strong>Course:</strong> ${details.courseName}</p>
            <p><strong>Term:</strong> ${details.termName}</p>
            <p><strong>Amount:</strong> $${amountFormatted} AUD</p>
          </div>
        </div>
      `,
    });
  },

  /**
   * Send payment reminder (for overdue invoices)
   */
  async sendPaymentReminder(
    studentEmail: string,
    studentName: string,
    details: {
      termName: string;
      courseName: string;
      amount: number;
      dueDate: Date;
      daysOverdue: number;
      stripeInvoiceUrl?: string;
    }
  ) {
    const amountFormatted = (details.amount / 100).toFixed(2);
    const dueDateFormatted = details.dueDate.toLocaleDateString('en-AU');

    await resend.emails.send({
      from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
      to: studentEmail,
      subject: `Payment Reminder - ${details.termName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #d32f2f;">Payment Reminder</h2>
          
          <p>Hi ${studentName},</p>
          
          <p>This is a friendly reminder that your payment for ${details.courseName} is now ${details.daysOverdue} day(s) overdue.</p>
          
          <div style="background-color: #ffebee; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #d32f2f;">
            <h3 style="margin-top: 0;">Outstanding Payment</h3>
            <p><strong>Course:</strong> ${details.courseName}</p>
            <p><strong>Term:</strong> ${details.termName}</p>
            <p><strong>Amount Due:</strong> $${amountFormatted} AUD</p>
            <p><strong>Due Date:</strong> ${dueDateFormatted}</p>
          </div>
          
          ${details.stripeInvoiceUrl ? `
            <p>
              <a href="${details.stripeInvoiceUrl}" 
                 style="background-color: #d32f2f; color: white; padding: 12px 24px; 
                        text-decoration: none; border-radius: 4px; display: inline-block;">
                Pay Now
              </a>
            </p>
          ` : ''}
          
          <p>If you've already paid or have any questions, please contact us.</p>
          
          <p>Best regards,<br>
          ${process.env.FROM_NAME}</p>
        </div>
      `,
    });
  },

  /**
   * Send welcome email to new student
   */
  // async sendWelcomeEmail(
  //   studentEmail: string,
  //   studentName: string,
  //   details: {
  //     courseName: string;
  //     termName: string;
  //   }
  // ) {
  //   await resend.emails.send({
  //     from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
  //     to: studentEmail,
  //     subject: `Welcome to ${process.env.FROM_NAME}!`,
  //     html: `
  //       <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  //         <h2 style="color: #4CAF50;">Welcome to ${process.env.FROM_NAME}!</h2>
          
  //         <p>Hi ${studentName},</p>
          
  //         <p>Welcome! We're thrilled to have you join us for ${details.courseName} this ${details.termName}.</p>
          
  //         <div style="background-color: #e3f2fd; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #2196F3;">
  //           <h3 style="margin-top: 0;">🎓 Your Trial Period</h3>
  //           <p>You get <strong>2 free trial lessons</strong> to experience our classes.</p>
  //           <p>After your trial, you'll receive an invoice for the full term.</p>
  //         </div>
          
  //         <p><strong>What's Next?</strong></p>
  //         <ul>
  //           <li>Check your class schedule in the student portal</li>
  //           <li>Join your first class and meet your tutor</li>
  //           <li>Ask questions anytime - we're here to help!</li>
  //         </ul>
          
  //         <p>We look forward to supporting your learning journey!</p>
          
  //         <p>Best regards,<br>
  //         ${process.env.FROM_NAME}</p>
  //       </div>
  //     `,
  //   });
  // }
};
