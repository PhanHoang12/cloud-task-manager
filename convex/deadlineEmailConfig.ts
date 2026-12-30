export const HOUR = 60 * 60 * 1000;
export const REMINDER_ZONE = 'Asia/Ho_Chi_Minh';
export type ReminderStage = '24h' | '2h';
export const validEmail = (email: string) => email.length <= 254 && /^[^\s<>@,;\r\n]+@[^\s<>@,;\r\n]+\.[^\s<>@,;\r\n]+$/.test(email);
export function emailConfig() {
  if (process.env.DEADLINE_EMAIL_ENABLED !== 'true') return null;
  const user = process.env.SMTP_USER?.trim() ?? '';
  const pass = process.env.SMTP_PASS ?? '';
  const from = process.env.SMTP_FROM?.trim() || user;
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || '465');
  if (!validEmail(user) || !validEmail(from) || !pass || !/^[a-zA-Z0-9.-]+$/.test(host) || ![465, 587].includes(port)) return null;
  try {
    const url = new URL(process.env.EMAIL_APP_URL ?? '');
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') return null;
    return { user, pass, from, host, port, baseUrl: url.origin };
  } catch { return null; }
}
export function reminderWindow(dueDate: string, now: number): ReminderStage | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return null;
  const date = new Date(`${dueDate}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== dueDate) return null;
  const remaining = Date.parse(`${dueDate}T00:00:00+07:00`) + 24 * HOUR - now;
  return remaining > 0 && remaining <= 24 * HOUR ? (remaining <= 2 * HOUR ? '2h' : '24h') : null;
}
const escape = (value: string) => value.replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]!));
export type EmailTask = { title: string; project: string; dueDate: string; workspaceId: string; projectId: string; taskId: string };
export function deadlineMessage(baseUrl: string, stage: ReminderStage, items: EmailTask[], options: { recipientName?: string; now?: number } = {}) {
  const label = stage === '2h' ? '2 hours' : '24 hours';
  const subject = `CloudTask Pro: ${items.length} ${items.length === 1 ? 'task due' : 'tasks due'} within ${label}`;
  const now = options.now ?? Date.now();
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: REMINDER_ZONE }).format(now);
  const year = new Intl.DateTimeFormat('en-US', { timeZone: REMINDER_ZONE, year: 'numeric' }).format(now);
  const name = options.recipientName?.replace(/[\r\n]+/g, ' ').trim().slice(0, 80);
  const greeting = name ? `Hi ${name},` : 'Hi there,';
  const countLabel = items.length === 1 ? '1 assigned task' : `${items.length} assigned tasks`;
  const introduction = `You have ${countLabel} due within the next ${label}. Please review ${items.length === 1 ? 'your task and update its' : 'your tasks and update their'} progress.`;
  const rows = items.map(item => {
    const url = `${baseUrl}/workspaces/${encodeURIComponent(item.workspaceId)}/projects/${encodeURIComponent(item.projectId)}?task=${encodeURIComponent(item.taskId)}`;
    const due = `${item.dueDate}, 23:59 (${REMINDER_ZONE}, UTC+7)`;
    const date = new Date(`${item.dueDate}T12:00:00+07:00`);
    const dateLabel = Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('en-US', {
      timeZone: REMINDER_ZONE, month: 'long', day: 'numeric', year: 'numeric',
    }).format(date) : item.dueDate;
    const deadlineLabel = item.dueDate === today ? 'Due today at 11:59 PM' : `Due ${dateLabel} at 11:59 PM`;
    return { ...item, url, due, dateLabel, deadlineLabel };
  });
  const metadataRow = (icon: string, title: string, value: string) => `<tr><td valign="top" style="padding:9px 12px 9px 0;color:#5e6d83;font-size:13px;line-height:20px;width:34%"><span aria-hidden="true" style="font-family:Arial,sans-serif;padding-right:8px">${icon}</span>${title}</td><td align="right" valign="top" style="padding:9px 0;color:#17243e;font-size:13px;line-height:20px;word-break:break-word">${escape(value)}</td></tr>`;
  const taskBlocks = rows.map((item, index) => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse${index ? ';border-top:1px solid #e2e8f0;margin-top:24px' : ''}"><tr><td style="padding-top:${index ? 24 : 0}px">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse"><tr><td bgcolor="#fff7ed" style="padding:13px 14px;border-radius:8px;background:#fff7ed;color:#a6420a;font-size:14px;line-height:22px;font-weight:600"><span aria-hidden="true" style="padding-right:7px">&#9684;</span>${escape(item.deadlineLabel)}</td></tr></table>
    <h2 style="margin:20px 0 10px;font-size:17px;line-height:26px;font-weight:600;color:#17243e;word-break:break-word">${escape(item.title)}</h2>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse">
      ${metadataRow('&#9633;', 'Project', item.project)}
      ${metadataRow('&#9638;', 'Due date', item.dateLabel)}
      ${metadataRow('&#9684;', 'Due time', '11:59 PM (UTC+7)')}
    </table>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="border-collapse:separate;margin-top:14px"><tr><td bgcolor="#4665e9" style="background:#4665e9;border-radius:8px;mso-padding-alt:14px 18px"><a href="${escape(item.url)}" style="display:inline-block;padding:14px 18px;border:1px solid #4665e9;border-radius:8px;color:#ffffff;font-size:14px;line-height:20px;font-weight:600;text-decoration:none;mso-padding-alt:0">View task <span aria-hidden="true" style="padding-left:6px">&rarr;</span></a></td></tr></table>
  </td></tr></table>`).join('');
  const preferencesUrl = `${baseUrl}/profile`;
  return {
    subject,
    text: `${subject}\n\n${greeting}\n\n${introduction}\n\n${rows.map(item => `${item.deadlineLabel}\n${item.title}\nProject: ${item.project}\nDue date: ${item.dateLabel}\nDue: ${item.due}\nView task: ${item.url}`).join('\n\n')}\n\nYou're receiving this email because you're assigned to ${items.length === 1 ? 'this task' : 'these tasks'} in CloudTask Pro and enabled deadline email reminders.\nThis is an automated notification. Sign in to access your tasks.\nManage preferences: ${preferencesUrl}`,
    html: `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escape(subject)}</title><style>@media only screen and (max-width:480px){.email-outer{padding:8px!important}.email-frame{padding:8px!important}.email-content{padding:20px 16px!important}.email-title{font-size:22px!important}}</style></head>
    <body style="margin:0;padding:0;background:#f5f7fc;font-family:Arial,Helvetica,sans-serif;color:#17243e;-webkit-text-size-adjust:100%">
    <div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escape(`Your assigned ${items.length === 1 ? 'task is' : 'tasks are'} due within ${label}. Review the details in CloudTask Pro.`)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f5f7fc" style="width:100%;background:#f5f7fc;border-collapse:collapse"><tr><td class="email-outer" align="center" style="padding:16px">
    <!--[if mso]><table role="presentation" width="720" cellspacing="0" cellpadding="0" border="0"><tr><td><![endif]-->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:720px;border:1px solid #dce2ec;border-radius:14px;background:#f5f7fc"><tr><td class="email-frame" style="padding:16px 16px 0">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="width:100%;background:#ffffff;border-radius:12px"><tr><td class="email-content" style="padding:24px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse;border-bottom:1px solid #e2e8f0"><tr><td style="padding-bottom:24px">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td width="34" height="34" align="center" valign="middle" bgcolor="#4665e9" style="width:34px;height:34px;background:#4665e9;border-radius:8px;color:white;font-family:Arial,sans-serif;font-size:24px;line-height:34px" aria-hidden="true">&#9729;&#65038;</td><td style="padding-left:9px;font-size:18px;line-height:26px;font-weight:600;color:#17243e">CloudTask <span style="color:#4665e9">Pro</span></td></tr></table>
      </td></tr></table>
      <p style="margin:24px 0 20px;font-size:13px;line-height:20px;color:#a6420a"><span aria-hidden="true" style="padding-right:7px">&#9684;</span>Deadline reminder</p>
      <h1 class="email-title" style="margin:0 0 16px;font-size:24px;line-height:32px;letter-spacing:-0.4px;font-weight:600;color:#17243e">Your deadline is approaching</h1>
      <p style="margin:0 0 16px;font-size:14px;line-height:24px;color:#425273">${escape(greeting)}</p>
      <p style="margin:0 0 20px;font-size:14px;line-height:24px;color:#5e6d83">${escape(introduction)}</p>
      ${taskBlocks}
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse;margin-top:26px;border-top:1px solid #e2e8f0"><tr><td style="padding-top:20px">
        <p style="margin:0 0 10px;font-size:11px;line-height:19px;color:#5e6d83">You're receiving this email because you're assigned to ${items.length === 1 ? 'this task' : 'these tasks'} in CloudTask Pro and enabled deadline email reminders.</p>
        <p style="margin:0;font-size:11px;line-height:19px;color:#5e6d83">This is an automated notification. <a href="${escape(preferencesUrl)}" style="color:#3453d9;text-decoration:underline">Manage preferences</a>.</p>
        <p style="margin:8px 0 0;font-size:11px;line-height:19px;color:#5e6d83">Sign in to access your tasks.</p>
      </td></tr></table>
    </td></tr></table>
    </td></tr><tr><td align="center" style="padding:12px 16px;font-size:11px;line-height:18px;color:#5e6d83">&copy; ${year} CloudTask Pro</td></tr></table>
    <!--[if mso]></td></tr></table><![endif]-->
    </td></tr></table></body></html>`,
  };
}
