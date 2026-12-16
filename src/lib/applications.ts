import 'server-only';
import { ensureSchema, getSql, isDatabaseConfigured } from './db';
import type { PortfolioData } from '@/data/resume';

export type GeneralTemplateKey = 'fullstack' | 'freelance' | 'automation';
export type GeneratorProvider = 'gemini' | 'openai' | 'smart-matcher' | 'default-template';

export type GeneratedApplicationEmail = {
  subject: string;
  body: string;
  matchedSkills: string[];
  provider: GeneratorProvider;
};

export type SentApplicationRecord = {
  id: number;
  employerEmail: string;
  subject: string;
  body: string;
  mode: 'general' | 'ai';
  portfolioUrl: string;
  jobDescription: string | null;
  createdAt: string;
};

export function getConfiguredAiProvider(): 'gemini' | 'openai' | null {
  if (process.env.GEMINI_API_KEY?.trim()) return 'gemini';
  if (process.env.OPENAI_API_KEY?.trim()) return 'openai';
  return null;
}

export function buildGeneralApplicationEmail(
  portfolio: PortfolioData,
  portfolioUrl: string,
  template: GeneralTemplateKey = 'fullstack'
): GeneratedApplicationEmail {
  const { name, title, email } = portfolio.profile;
  const cleanUrl = portfolioUrl.trim().replace(/\/+$/, '');

  if (template === 'freelance') {
    return {
      subject: `Full Stack Developer Available for Contract / Project Work — ${name}`,
      body: [
        'Hi Hiring Team,',
        '',
        `I'm ${name}, a ${title} with 10+ years of experience shipping production web applications end to end — from React, Next.js, and TanStack Start front ends to Java Spring Boot, Node.js, and Laravel APIs backed by PostgreSQL and MySQL.`,
        '',
        'Recently I have delivered freelance projects including an online office-supply e-commerce store (Next.js, Prisma, PostgreSQL, PayPal, AWS) and a live room booking platform at https://jennyswhitehaven.com (TanStack Start, Spring Boot, Neon PostgreSQL, Cloudflare R2, Stripe & PayMaya).',
        '',
        `You can review my full work history and technical stack here: ${cleanUrl}`,
        '',
        'If you have an upcoming build, feature backlog, or system you need reliable hands on, I would be glad to discuss how I can help.',
        '',
        'Best regards,',
        name,
        email,
        cleanUrl,
      ].join('\n'),
      matchedSkills: ['ReactJS', 'Next.js', 'TanStack Start', 'Java Spring Boot', 'PostgreSQL', 'AWS'],
      provider: 'default-template',
    };
  }

  if (template === 'automation') {
    return {
      subject: `Custom Business & Payroll Automation Developer — ${name}`,
      body: [
        'Hi Team,',
        '',
        `I'm ${name}, a ${title} with 10+ years of experience building custom internal business software — including payroll systems, attendance trackers, POS/inventory tools, and automated reporting exports.`,
        '',
        'If your team is still managing payroll or daily operations manually across spreadsheets, I can help design and ship a tailored web application built around your exact company rules, calculations, and approval workflows.',
        '',
        `You can see my background and live work here: ${cleanUrl}`,
        '',
        'Would you be open to a quick chat about what you are looking to streamline?',
        '',
        'Best regards,',
        name,
        email,
        cleanUrl,
      ].join('\n'),
      matchedSkills: ['Payroll Systems', 'PostgreSQL', 'MySQL', 'Next.js', 'Laravel', 'Java Spring Boot'],
      provider: 'default-template',
    };
  }

  // Default: general full-stack developer application
  return {
    subject: `Application for ${title} — ${name}`,
    body: [
      'Hi Hiring Team,',
      '',
      `I'm ${name}, a ${title} with over 10 years of experience building and maintaining production web systems from database schema to cloud deployment.`,
      '',
      'My core stack includes React, Next.js, TanStack Start, TypeScript, Java Spring Boot, Node.js (Fastify/Express), Laravel, PostgreSQL, MySQL, Docker, and AWS. Across full-time and freelance roles, I have delivered e-commerce stores, real-time WebSocket platforms, booking systems (https://jennyswhitehaven.com), healthcare parsers, and internal payroll applications.',
      '',
      `Please feel free to review my portfolio and complete work history here: ${cleanUrl}`,
      '',
      'I would welcome the opportunity to discuss how my experience can contribute to your team. Thank you for your time and consideration.',
      '',
      'Best regards,',
      name,
      email,
      cleanUrl,
    ].join('\n'),
    matchedSkills: ['ReactJS', 'Next.js', 'TypeScript', 'Java Spring Boot', 'Node.js', 'PostgreSQL'],
    provider: 'default-template',
  };
}

const SKILL_ALIASES: Record<string, string[]> = {
  ReactJS: ['react', 'reactjs', 'react.js'],
  'Next.js': ['next', 'nextjs', 'next.js'],
  'TanStack Start': ['tanstack', 'tanstack start', 'tanstack router'],
  TypeScript: ['typescript', 'ts'],
  'Material UI': ['mui', 'material ui', 'material-ui'],
  'Redux Toolkit': ['redux', 'redux toolkit'],
  'React Query': ['react query', 'tanstack query'],
  'Node.js': ['node', 'nodejs', 'node.js'],
  ExpressJS: ['express', 'expressjs'],
  Fastify: ['fastify'],
  'Java Spring Boot': ['java', 'spring', 'spring boot', 'springboot'],
  Laravel: ['laravel', 'php'],
  CodeIgniter: ['codeigniter'],
  '.NET': ['.net', 'dotnet', 'c#'],
  MySQL: ['mysql'],
  PostgreSQL: ['postgres', 'postgresql'],
  'Neon (PostgreSQL)': ['neon', 'neon db'],
  'AWS EC2': ['aws', 'ec2', 'amazon web services'],
  'Cloudflare R2': ['cloudflare', 'r2'],
  Docker: ['docker', 'container'],
  'PayPal API': ['paypal'],
  'Stripe API': ['stripe'],
};

function extractRoleHint(jd: string): string {
  const lines = jd
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2 && l.length < 90);

  const explicit = jd.match(
    /(?:position|role|job title|hiring(?:\s+for)?(?:\s+a|\s+an)?)\s*[:\-]?\s*([A-Za-z0-9/.+# -]{4,60})/i
  );
  if (explicit?.[1]) {
    return explicit[1].trim().replace(/[.,;:!?]+$/, '');
  }

  const first = lines[0];
  if (
    first &&
    /(developer|engineer|architect|programmer|fullstack|full-stack|full stack|frontend|backend|lead)/i.test(
      first
    )
  ) {
    return first.replace(/^(we are hiring|hiring|job opening)[:\s-]*/i, '').trim();
  }

  return 'Full Stack Developer';
}

function buildSmartMatchedEmail(
  portfolio: PortfolioData,
  portfolioUrl: string,
  jobDescription: string
): GeneratedApplicationEmail {
  const jdLower = jobDescription.toLowerCase();
  const cleanUrl = portfolioUrl.trim().replace(/\/+$/, '');
  const { name, email } = portfolio.profile;

  const matchedSkills: string[] = [];
  for (const row of portfolio.skillsTable) {
    const candidates = [row.name.toLowerCase(), ...(SKILL_ALIASES[row.name] ?? [])];
    const hit = candidates.some((kw) => {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(jdLower);
    });
    if (hit && !matchedSkills.includes(row.name)) {
      matchedSkills.push(row.name);
    }
  }

  // Rank experience entries by overlap with the JD
  const jdTokens = new Set(
    jdLower
      .split(/[^a-z0-9+#.]+/)
      .filter((t) => t.length >= 3)
  );

  const scoredJobs = portfolio.experience
    .map((job) => {
      const haystack = [job.role, job.project, job.summary, ...job.highlights, ...job.stack]
        .join(' ')
        .toLowerCase();
      let score = 0;
      for (const token of jdTokens) {
        if (haystack.includes(token)) score += 1;
      }
      return { job, score };
    })
    .sort((a, b) => b.score - a.score);

  const topJobs = scoredJobs.slice(0, 2).map((item) => item.job);
  const roleHint = extractRoleHint(jobDescription);
  const skillsSummary =
    matchedSkills.length > 0
      ? matchedSkills.slice(0, 8).join(', ')
      : 'React, Next.js, TypeScript, Node.js, Java Spring Boot, PostgreSQL, and AWS';

  const projectBullets = topJobs
    .map((job) => {
      const linkSuffix = job.url ? ` (${job.url})` : '';
      return `• ${job.project}${linkSuffix} — ${job.summary}`;
    })
    .join('\n');

  return {
    subject: `Application for ${roleHint} — ${name}`,
    body: [
      'Hi Hiring Team,',
      '',
      `I'm writing to express my interest in the ${roleHint} opportunity. I'm ${name}, a Full Stack Web Developer with 10+ years of experience shipping production web systems end to end.`,
      '',
      `From your job description, my hands-on experience aligns closely with your stack, including ${skillsSummary}. Here are a couple of relevant systems I have built:`,
      '',
      projectBullets,
      '',
      `You can explore my full portfolio, work history, and technical stack here: ${cleanUrl}`,
      '',
      'I would love the chance to discuss how I can help your team deliver on these goals. Thank you for considering my application.',
      '',
      'Best regards,',
      name,
      email,
      cleanUrl,
    ].join('\n'),
    matchedSkills: matchedSkills.slice(0, 10),
    provider: 'smart-matcher',
  };
}

function buildResumeContextForLlm(portfolio: PortfolioData, portfolioUrl: string): string {
  const skills = portfolio.skillsTable
    .map((s) => `${s.name} (${s.years ?? 'experienced'})`)
    .join(', ');

  const experience = portfolio.experience
    .slice(0, 7)
    .map(
      (job) =>
        `- ${job.role} at ${job.company} (${job.period}) | Project: ${job.project}${job.url ? ` (${job.url})` : ''} | Stack: ${job.stack.join(', ')} | Summary: ${job.summary}`
    )
    .join('\n');

  const services = portfolio.services.map((s) => `- ${s.title}: ${s.description}`).join('\n');

  return [
    `Candidate Name: ${portfolio.profile.name}`,
    `Title: ${portfolio.profile.title}`,
    `Location: ${portfolio.profile.location}`,
    `Email: ${portfolio.profile.email}`,
    `Portfolio URL: ${portfolioUrl}`,
    `Summary: ${portfolio.profile.summary}`,
    '',
    `Services:\n${services}`,
    '',
    `Skills: ${skills}`,
    '',
    `Work History:\n${experience}`,
  ].join('\n');
}

function parseAiJsonResponse(rawText: string): {
  subject: string;
  body: string;
  matchedSkills: string[];
} | null {
  const trimmed = rawText.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
  try {
    const parsed = JSON.parse(trimmed) as {
      subject?: unknown;
      body?: unknown;
      matchedSkills?: unknown;
    };
    if (typeof parsed.subject === 'string' && typeof parsed.body === 'string') {
      return {
        subject: parsed.subject.trim(),
        body: parsed.body.trim(),
        matchedSkills: Array.isArray(parsed.matchedSkills)
          ? parsed.matchedSkills.filter((x): x is string => typeof x === 'string').slice(0, 10)
          : [],
      };
    }
  } catch {
    return null;
  }
  return null;
}

export async function generateTailoredApplicationEmail(
  portfolio: PortfolioData,
  portfolioUrl: string,
  jobDescription: string
): Promise<GeneratedApplicationEmail> {
  const cleanUrl = portfolioUrl.trim().replace(/\/+$/, '');
  const resumeContext = buildResumeContextForLlm(portfolio, cleanUrl);

  const systemPrompt = [
    'You write concise, authentic, high-converting job application emails for a senior full stack developer.',
    'Rules:',
    '- Return ONLY valid JSON with keys: "subject" (string), "body" (string), and "matchedSkills" (string[] of up to 8 matching skills from the resume).',
    '- Base every claim STRICTLY on the provided candidate resume — never invent skills, employers, or years.',
    '- Keep the email body crisp (140-220 words), direct, friendly, and human — avoid cliches like "I am thrilled" or "rockstar".',
    `- MUST include the candidate's live portfolio link (${cleanUrl}) naturally in the email body and sign off with the candidate's name and email.`,
    '- Reference 1-2 specific relevant projects from the resume that match the employer job description.',
  ].join('\n');

  const userPrompt = `CANDIDATE RESUME:\n${resumeContext}\n\nEMPLOYER JOB DESCRIPTION:\n${jobDescription.trim()}`;

  // 1. Google Gemini API
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: 0.4,
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        const parsed = parseAiJsonResponse(text);
        if (parsed) {
          return { ...parsed, provider: 'gemini' };
        }
      } else {
        console.error('Gemini API error:', res.status, await res.text().catch(() => ''));
      }
    } catch (error) {
      console.error('Gemini request failed:', error);
    }
  }

  // 2. OpenAI API
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    try {
      const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = json.choices?.[0]?.message?.content ?? '';
        const parsed = parseAiJsonResponse(text);
        if (parsed) {
          return { ...parsed, provider: 'openai' };
        }
      } else {
        console.error('OpenAI API error:', res.status, await res.text().catch(() => ''));
      }
    } catch (error) {
      console.error('OpenAI request failed:', error);
    }
  }

  // 3. Built-in smart resume-to-JD matcher fallback
  return buildSmartMatchedEmail(portfolio, cleanUrl, jobDescription);
}

export async function saveSentApplication(input: {
  employerEmail: string;
  subject: string;
  body: string;
  mode: 'general' | 'ai';
  portfolioUrl: string;
  jobDescription?: string;
}): Promise<SentApplicationRecord | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO sent_applications (
      employer_email,
      subject,
      body,
      mode,
      portfolio_url,
      job_description
    )
    VALUES (
      ${input.employerEmail},
      ${input.subject},
      ${input.body},
      ${input.mode},
      ${input.portfolioUrl},
      ${input.jobDescription?.trim() || null}
    )
    RETURNING id, employer_email, subject, body, mode, portfolio_url, job_description, created_at
  `;

  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: Number(r.id),
    employerEmail: String(r.employer_email),
    subject: String(r.subject),
    body: String(r.body),
    mode: r.mode === 'ai' ? 'ai' : 'general',
    portfolioUrl: String(r.portfolio_url),
    jobDescription: r.job_description ? String(r.job_description) : null,
    createdAt: new Date(r.created_at as string).toISOString(),
  };
}

export async function listSentApplications(): Promise<SentApplicationRecord[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, employer_email, subject, body, mode, portfolio_url, job_description, created_at
    FROM sent_applications
    ORDER BY created_at DESC
    LIMIT 50
  `;

  return rows.map((r) => ({
    id: Number(r.id),
    employerEmail: String(r.employer_email),
    subject: String(r.subject),
    body: String(r.body),
    mode: r.mode === 'ai' ? 'ai' : 'general',
    portfolioUrl: String(r.portfolio_url),
    jobDescription: r.job_description ? String(r.job_description) : null,
    createdAt: new Date(r.created_at as string).toISOString(),
  }));
}

export async function deleteSentApplication(id: number): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureSchema();
  const sql = getSql();
  await sql`DELETE FROM sent_applications WHERE id = ${id}`;
}
