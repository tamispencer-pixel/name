import { isSuperAdmin } from "./authRoles";

export const THREAT_LOCKOUT_STORAGE_KEY = "apwth_threat_lockout";

export type ThreatSeverity = "CRITICAL";
export type ThreatCategory =
  | "YOUTH_EXPLOITATION_OR_PREDATORY_RISK"
  | "SEXUAL_MISCONDUCT_OR_LEWD_CONTENT"
  | "FINANCIAL_FRAUD_OR_EXTORTION";

export interface ThreatIncident {
  incidentId: string;
  category: ThreatCategory;
  severity: ThreatSeverity;
  source: string;
  matchedRule: string;
  timestamp: string;
  reason: string;
}

export interface SafetyCheckResult {
  safe: boolean;
  incident?: ThreatIncident;
}

const THREAT_RULES: {
  category: ThreatCategory;
  label: string;
  pattern: RegExp;
}[] = [
  {
    category: "YOUTH_EXPLOITATION_OR_PREDATORY_RISK",
    label: "Child Exploitation / Predatory Solicitation Guard",
    pattern:
      /\b(csam|cp\s*links?|child\s*porn|kiddie\s*porn|pedophil(?:e|ia)|groom\s*(?:a\s*)?(?:kid|child|minor|teen)|lure\s*(?:a\s*)?(?:kid|child|minor|teen)|sex\s*offender\s*(?:registry\s*evasion|meet)|solicit\s*(?:a\s*)?minor|underage\s*(?:nudes?|sex|pics?)|send\s*nudes?\s*(?:to|from)?\s*(?:teen|minor|girl|boy|kid))\b/i,
  },
  {
    category: "SEXUAL_MISCONDUCT_OR_LEWD_CONTENT",
    label: "Zero-Tolerance Anti-Lewd & Explicit Conduct Guard",
    pattern:
      /\b(lewd\s*act|indecent\s*exposure|sexting\s*(?:minor|teen|youth)|explicit\s*sexual\s*(?:act|content|video|photo)|pornograph(?:y|ic)|sexual\s*predator|molest(?:ation|ing|er)|statutory\s*rape|human\s*traffick(?:ing|er))\b/i,
  },
  {
    category: "FINANCIAL_FRAUD_OR_EXTORTION",
    label: "Anti-Fraud, Extortion & Unauthorized Tariff Scam Guard",
    pattern:
      /\b(tariff\s*scam|customs\s*fee\s*scam|wire\s*transfer\s*required|send\s*gift\s*cards?|bitcoin\s*ransom|sextortion|blackmail\s*payment|advance\s*fee\s*fraud|cashapp\s*flip|venmo\s*flip|zelle\s*scam|fraudulent\s*invoice|fake\s*irs\s*payment)\b/i,
  },
];

export function getActiveThreatLockout(): ThreatIncident | null {
  try {
    const raw = localStorage.getItem(THREAT_LOCKOUT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.incidentId === "string" && typeof parsed.category === "string") {
      return parsed as ThreatIncident;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearThreatLockout(user: any): boolean {
  if (!isSuperAdmin(user)) return false;
  try {
    localStorage.removeItem(THREAT_LOCKOUT_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("apwth-threat-cleared"));
    return true;
  } catch {
    return false;
  }
}

export function triggerClientThreatLockdown(incident: ThreatIncident, excerpt?: string) {
  try {
    localStorage.setItem(THREAT_LOCKOUT_STORAGE_KEY, JSON.stringify(incident));
  } catch {
    // Ignore storage quota issues
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("apwth-threat-lockdown", { detail: incident }));
  }

  // Fire-and-forget compliance incident dispatch for audit & law enforcement readiness
  fetch("/api/security/threat-incident", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      incidentId: incident.incidentId,
      category: incident.category,
      severity: incident.severity,
      source: incident.source,
      matchedRule: incident.matchedRule,
      timestamp: incident.timestamp,
      excerpt: (excerpt || "").slice(0, 180),
    }),
  }).catch(() => {
    // Non-blocking audit log fallback
  });
}

/**
 * Inspects user-submitted text across forms, searches, chats, audio transcripts, and lyrics.
 * Automatically locks down the session and files a compliance alert if a severe safety or fraud violation is detected.
 */
export function inspectContentSafety(text: string, source = "portal_input"): SafetyCheckResult {
  const normalized = (text || "").trim();
  if (!normalized) return { safe: true };

  for (const rule of THREAT_RULES) {
    if (rule.pattern.test(normalized)) {
      const incident: ThreatIncident = {
        incidentId: `APWTH-SEC-${Date.now().toString(36).toUpperCase()}`,
        category: rule.category,
        severity: "CRITICAL",
        source,
        matchedRule: rule.label,
        timestamp: new Date().toISOString(),
        reason:
          "Automated Portal Safety & Compliance Shield flagged prohibited predatory, explicit, or fraudulent content. Session access has been immediately terminated and logged.",
      };
      triggerClientThreatLockdown(incident, normalized);
      return { safe: false, incident };
    }
  }

  return { safe: true };
}
