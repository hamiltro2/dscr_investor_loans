import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { sendCapLeadNotification } from '@/lib/email';

function isAuthorized(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization');
  const adminKey = req.headers.get('x-admin-key');
  const validSecrets = [
    process.env.ADMIN_API_KEY,
    process.env.CRON_SECRET,
    process.env.MARKETING_APPROVAL_SECRET,
  ].filter(Boolean) as string[];

  if (validSecrets.length === 0) return false;
  return validSecrets.some(
    (secret) => adminKey === secret || authHeader === `Bearer ${secret}`
  );
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    await transporter.verify();

    const info = await transporter.sendMail({
      from: `Capital Bridge Solutions <${process.env.SMTP_FROM}>`,
      to: process.env.SMTP_TO?.split(',')[0] || 'info@capitalbridgesolutions.com',
      subject: '[ADMIN DIAGNOSTIC] Test Email from Capital Bridge Solutions',
      html: `
        <h2>SMTP Diagnostic Passed</h2>
        <p>Timestamp: ${new Date().toISOString()}</p>
      `,
    });

    return NextResponse.json({
      success: true,
      message: 'Test email sent successfully',
      messageId: info.messageId,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'SMTP verification failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const sampleLead = {
      id: 'test-lead-' + Date.now(),
      name: 'Diagnostic Test Lead',
      email: 'test@example.com',
      phone: '(949) 339-3555',
      productType: 'dscr',
      loanAmountRequested: 500000,
      timeline: '30-60 days',
      address: '123 Test Property Ave',
      city: 'Orange County',
      state: 'CA',
      zip: '92660',
      propertyType: 'Multi-family',
      rentalIncome: 6500,
      score: 85,
      status: 'qualified',
      consentGiven: true,
      notes: 'Admin diagnostic test notification',
    };

    await sendCapLeadNotification(sampleLead);

    return NextResponse.json({
      success: true,
      message: 'Diagnostic notification sent successfully',
      leadId: sampleLead.id,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Notification diagnostic failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
