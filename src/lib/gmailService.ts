// Gmail REST API client integration for Youth & Young Adult Turn to Talk

export interface EmailPayload {
  to: string;
  subject: string;
  bodyHtml?: string;
  bodyText?: string;
  from?: string;
}

export interface GmailProfile {
  emailAddress: string;
  messagesTotal: number;
  threadsTotal: number;
  historyId: string;
}

export interface GmailMessageHeader {
  name: string;
  value: string;
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  snippet: string;
  subject?: string;
  from?: string;
  date?: string;
  to?: string;
  internalDate?: string;
}

// Safely encode unicode string to base64url format for Gmail API
export function base64UrlEncode(str: string): string {
  const utf8Bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  const base64 = btoa(binary);
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Build standard RFC 2822 email message
export function buildRfc2822Message(payload: EmailPayload): string {
  const boundary = "boundary_turn_to_talk_" + Date.now();
  const headers = [
    `To: ${payload.to}`,
    payload.from ? `From: ${payload.from}` : "",
    `Subject: ${payload.subject}`,
    "MIME-Version: 1.0",
    payload.bodyHtml
      ? `Content-Type: multipart/alternative; boundary="${boundary}"`
      : "Content-Type: text/plain; charset=UTF-8",
  ]
    .filter(Boolean)
    .join("\r\n");

  let body = "";
  if (payload.bodyHtml) {
    const textPart = payload.bodyText || payload.bodyHtml.replace(/<[^>]+>/g, "");
    body = [
      `--${boundary}`,
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: 7bit",
      "",
      textPart,
      "",
      `--${boundary}`,
      "Content-Type: text/html; charset=UTF-8",
      "Content-Transfer-Encoding: 7bit",
      "",
      payload.bodyHtml,
      "",
      `--${boundary}--`,
    ].join("\r\n");
  } else {
    body = payload.bodyText || "";
  }

  return `${headers}\r\n\r\n${body}`;
}

// Send an email via Gmail API
export async function sendGmailEmail(accessToken: string, payload: EmailPayload): Promise<{ id: string; threadId: string }> {
  const rawEmail = buildRfc2822Message(payload);
  const encodedEmail = base64UrlEncode(rawEmail);

  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw: encodedEmail }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Gmail API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Create an email draft in Gmail
export async function createGmailDraft(accessToken: string, payload: EmailPayload): Promise<{ id: string; message: any }> {
  const rawEmail = buildRfc2822Message(payload);
  const encodedEmail = base64UrlEncode(rawEmail);

  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/drafts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: { raw: encodedEmail },
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Gmail API draft error: ${response.status}`);
  }

  return response.json();
}

// Fetch authenticated user's Gmail profile
export async function getGmailProfile(accessToken: string): Promise<GmailProfile> {
  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to fetch Gmail profile: ${response.status}`);
  }

  return response.json();
}

// Fetch recent messages list with details
export async function getRecentGmailMessages(accessToken: string, maxResults = 8, query = ""): Promise<GmailMessageSummary[]> {
  const queryParam = query ? `&q=${encodeURIComponent(query)}` : "";
  const listResponse = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}${queryParam}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!listResponse.ok) {
    const errData = await listResponse.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to fetch message list: ${listResponse.status}`);
  }

  const listData = await listResponse.json();
  if (!listData.messages || listData.messages.length === 0) {
    return [];
  }

  // Fetch header snippets for each message in parallel
  const details = await Promise.all(
    listData.messages.slice(0, maxResults).map(async (msg: { id: string; threadId: string }) => {
      try {
        const detailRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date&metadataHeaders=To`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
        if (!detailRes.ok) return null;
        const msgDetail = await detailRes.json();
        
        const headers: GmailMessageHeader[] = msgDetail.payload?.headers || [];
        const subject = headers.find((h) => h.name.toLowerCase() === "subject")?.value || "(No Subject)";
        const from = headers.find((h) => h.name.toLowerCase() === "from")?.value || "";
        const date = headers.find((h) => h.name.toLowerCase() === "date")?.value || "";
        const to = headers.find((h) => h.name.toLowerCase() === "to")?.value || "";

        return {
          id: msg.id,
          threadId: msg.threadId,
          snippet: msgDetail.snippet || "",
          subject,
          from,
          date,
          to,
          internalDate: msgDetail.internalDate,
        } as GmailMessageSummary;
      } catch {
        return null;
      }
    })
  );

  return details.filter(Boolean) as GmailMessageSummary[];
}

// Generate formatted HTML Email for a Devotional Reflection
export function formatDevotionalEmailHtml(params: {
  fruitName: string;
  declaration: string;
  userSituation?: string;
  storySegment?: string;
  prayer?: string;
  studyQuestions?: string[];
  userNotes?: string;
  senderName?: string;
}): string {
  const { fruitName, declaration, userSituation, storySegment, prayer, studyQuestions, userNotes, senderName } = params;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; }
    .card { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .header { background: #0f172a; padding: 28px 24px; text-align: center; color: #f8fafc; }
    .badge { display: inline-block; padding: 4px 12px; background: rgba(245, 158, 11, 0.2); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.4); border-radius: 9999px; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
    .title { font-size: 22px; font-weight: 700; margin: 4px 0 0 0; color: #fef3c7; }
    .content { padding: 28px 24px; }
    .section { margin-bottom: 24px; }
    .section-title { font-size: 13px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
    .declaration-box { background: #fffbeb; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 0 12px 12px 0; margin-bottom: 20px; }
    .declaration-text { font-size: 16px; font-style: italic; color: #92400e; font-weight: 600; line-height: 1.5; margin: 0; }
    .story-box { background: #f1f5f9; padding: 16px; border-radius: 12px; font-size: 14px; line-height: 1.6; color: #334155; }
    .prayer-box { background: #e0f2fe; border-left: 4px solid #0284c7; padding: 16px; border-radius: 0 12px 12px 0; font-size: 14px; font-style: italic; color: #0369a1; line-height: 1.6; }
    .notes-box { background: #faf5ff; border: 1px solid #e9d5ff; padding: 16px; border-radius: 12px; font-size: 14px; color: #581c87; line-height: 1.6; }
    .questions-list { padding-left: 20px; font-size: 14px; color: #475569; line-height: 1.6; }
    .footer { background: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <span class="badge">Teen Talk: Let's Talk • Our Voice</span>
      <h1 class="title">Life Principle Reflection: ${fruitName}</h1>
      <p style="font-size: 12px; color: #94a3b8; margin: 8px 0 0 0;">A Chance in Life Before the Streets — Giving Young People a Choice</p>
    </div>
    
    <div class="content">
      ${
        declaration
          ? `
      <div class="declaration-box">
        <div style="font-size: 11px; font-weight: bold; color: #b45309; text-transform: uppercase; margin-bottom: 4px;">Active Covenant Declaration</div>
        <p class="declaration-text">&ldquo;${declaration}&rdquo;</p>
      </div>`
          : ""
      }

      ${
        userSituation
          ? `
      <div class="section">
        <div class="section-title">Reflection Context</div>
        <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0;">${userSituation}</p>
      </div>`
          : ""
      }

      ${
        storySegment
          ? `
      <div class="section">
        <div class="section-title">I. Redemptive Story Segment</div>
        <div class="story-box">${storySegment}</div>
      </div>`
          : ""
      }

      ${
        prayer
          ? `
      <div class="section">
        <div class="section-title">II. Quiet Breath Prayer</div>
        <div class="prayer-box">&ldquo;${prayer}&rdquo;</div>
      </div>`
          : ""
      }

      ${
        studyQuestions && studyQuestions.length > 0
          ? `
      <div class="section">
        <div class="section-title">III. Heart Examination Questions</div>
        <ol class="questions-list">
          ${studyQuestions.map((q) => `<li style="margin-bottom: 6px;">${q}</li>`).join("")}
        </ol>
      </div>`
          : ""
      }

      ${
        userNotes
          ? `
      <div class="section">
        <div class="section-title">IV. Personal Journal Notes</div>
        <div class="notes-box">${userNotes.replace(/\n/g, "<br/>")}</div>
      </div>`
          : ""
      }
    </div>

    <div class="footer">
      Sent with care via <strong>Teen Talk: Let's Talk • Our Voice</strong><br/>
      ${senderName ? `Shared by ${senderName} | ` : ""}APWTH Youth Sanctuary — A Chance in Life Before the Streets
    </div>
  </div>
</body>
</html>
`;
}
