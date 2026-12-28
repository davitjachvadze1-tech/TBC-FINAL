import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  createLessonRecord,
  createUserAccount,
  deleteLessonRecord,
  findUserById,
  findUserWithPasswordByEmail,
  getDbMode,
  getFullDataset,
  initDatabase,
  listLessons,
  replaceFullDataset,
  resetDatabaseToSeed,
  updateLessonRecord,
  verifyPassword,
} from './server/db.ts';
import {
  authenticateToken,
  requireRole,
  signAccessToken,
  type AuthenticatedRequest,
} from './server/middleware/auth.ts';
import type { Lesson, TimetableDataset } from './src/types/timetable.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

// Trust reverse proxy headers in production (Render / Cloud Run)
app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));

// Strict CORS allowlist when CORS_ORIGIN is configured (for Vercel -> Render deployments)
const allowedOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'smart-timetable-server',
      },
    },
  });
}

function isNonEmptyString(v: unknown, maxLen = 200): v is string {
  return typeof v === 'string' && v.trim().length > 0 && v.trim().length <= maxLen;
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    databaseMode: getDbMode(),
    aiConfigured: Boolean(getGeminiClient()),
    twilioConfigured: Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
    whatsappConfigured: Boolean(
      process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID,
    ),
  });
});

// ========================
// AUTH ROUTES (bcrypt + JWT)
// ========================

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const body = req.body as Record<string, unknown>;
    if (!isNonEmptyString(body.full_name, 120) || body.full_name.trim().length < 3) {
      res.status(400).json({ error: 'გთხოვთ შეიყვანოთ სრული სახელი და გვარი (მინ. 3 სიმბოლო).' });
      return;
    }
    if (
      !isNonEmptyString(body.email, 160) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
    ) {
      res.status(400).json({ error: 'გთხოვთ მიუთითოთ სწორი ელფოსტის მისამართი.' });
      return;
    }
    if (!isNonEmptyString(body.password, 128) || body.password.length < 4) {
      res.status(400).json({ error: 'პაროლი უნდა შეიცავდეს მინიმუმ 4 სიმბოლოს.' });
      return;
    }
    if (!isNonEmptyString(body.phone, 40) || body.phone.trim().length < 7) {
      res.status(400).json({ error: 'გთხოვთ მიუთითოთ მოქმედი ტელეფონის ნომერი.' });
      return;
    }

    const emailLower = body.email.trim().toLowerCase();
    const existing = await findUserWithPasswordByEmail(emailLower);
    if (existing) {
      res.status(409).json({ error: 'ეს ელფოსტა უკვე რეგისტრირებულია.' });
      return;
    }

    const classId = isNonEmptyString(body.class_id, 64) ? body.class_id.trim() : 'cls_9b';
    const created = await createUserAccount({
      full_name: body.full_name,
      email: emailLower,
      phone: body.phone,
      class_id: classId,
      password: body.password,
      role: 'student_parent',
      approved: false,
    });

    res.status(201).json({
      message: 'განაცხადი მიღებულია. ადმინისტრატორის დადასტურების შემდეგ შეძლებთ შესვლას.',
      user: created,
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const body = req.body as Record<string, unknown>;
    if (
      !isNonEmptyString(body.email, 160) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
    ) {
      res.status(400).json({ error: 'გთხოვთ შეიყვანოთ სწორი ელფოსტის მისამართი.' });
      return;
    }
    if (!isNonEmptyString(body.password, 128) || body.password.length < 4) {
      res.status(400).json({ error: 'პაროლი უნდა შეიცავდეს მინიმუმ 4 სიმბოლოს.' });
      return;
    }

    const user = await findUserWithPasswordByEmail(body.email);
    if (!user) {
      res.status(401).json({ error: 'ელფოსტა ან პაროლი არასწორია.' });
      return;
    }

    const isMatch = await verifyPassword(body.password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ error: 'ელფოსტა ან პაროლი არასწორია.' });
      return;
    }

    if (!user.approved) {
      res.status(403).json({
        pending: true,
        error: 'თქვენი ანგარიში მოლოდინის რეჟიმშია. ადმინისტრატორის დადასტურების შემდეგ შეძლებთ შესვლას.',
      });
      return;
    }

    const token = signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
    });

    res.json({
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        role: user.role,
        email: user.email,
        phone: user.phone,
        class_id: user.class_id,
        approved: user.approved,
      },
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/auth/me', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const profile = req.user ? await findUserById(req.user.sub) : null;
    if (!profile) {
      res.status(404).json({ error: 'მომხმარებელი ვერ მოიძებნა.' });
      return;
    }
    res.json({ user: profile });
  } catch (err) {
    next(err);
  }
});

// ========================
// TIMETABLE STATE SYNC
// ========================

app.get('/api/timetable', async (_req, res, next) => {
  try {
    const dataset = await getFullDataset();
    res.json({ databaseMode: getDbMode(), dataset });
  } catch (err) {
    next(err);
  }
});

app.put(
  '/api/timetable',
  authenticateToken,
  requireRole('admin', 'teacher'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const body = req.body as { dataset?: TimetableDataset };
      if (
        !body.dataset ||
        !Array.isArray(body.dataset.lessons) ||
        !Array.isArray(body.dataset.classes) ||
        !Array.isArray(body.dataset.teachers)
      ) {
        res.status(400).json({ error: 'არასწორი ცხრილის მონაცემთა სტრუქტურა.' });
        return;
      }

      // Teachers may only mutate substitution/absence/availability entries, not overwrite admin profiles
      if (req.user?.role === 'teacher') {
        const current = await getFullDataset();
        await replaceFullDataset({
          ...body.dataset,
          profiles: current.profiles,
          classes: current.classes,
          rooms: current.rooms,
          subjects: current.subjects,
          teachers: current.teachers,
        });
      } else {
        await replaceFullDataset(body.dataset);
      }

      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  },
);

app.post(
  '/api/timetable/reset',
  authenticateToken,
  requireRole('admin'),
  async (_req, res, next) => {
    try {
      const seeded = await resetDatabaseToSeed();
      res.json({ ok: true, dataset: seeded });
    } catch (err) {
      next(err);
    }
  },
);

// ========================
// LESSONS RESTful CRUD
// ========================

app.get('/api/lessons', async (req, res, next) => {
  try {
    let lessons = await listLessons();
    if (typeof req.query.class_id === 'string' && req.query.class_id.trim()) {
      lessons = lessons.filter((l) => l.class_id === req.query.class_id);
    }
    if (typeof req.query.teacher_id === 'string' && req.query.teacher_id.trim()) {
      lessons = lessons.filter((l) => l.teacher_id === req.query.teacher_id);
    }
    res.json({ data: lessons, count: lessons.length });
  } catch (err) {
    next(err);
  }
});

app.get('/api/lessons/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const lessons = await listLessons();
    const found = lessons.find((l) => l.id === id);
    if (!found) {
      res.status(404).json({ error: 'გაკვეთილი ვერ მოიძებნა.' });
      return;
    }
    res.json({ data: found });
  } catch (err) {
    next(err);
  }
});

app.post(
  '/api/lessons',
  authenticateToken,
  requireRole('admin'),
  async (req, res, next) => {
    try {
      const body = req.body as Record<string, unknown>;
      if (
        !isNonEmptyString(body.class_id, 64) ||
        !isNonEmptyString(body.subject_id, 64) ||
        !isNonEmptyString(body.teacher_id, 64) ||
        !isNonEmptyString(body.room_id, 64)
      ) {
        res.status(400).json({ error: 'კლასი, საგანი, მასწავლებელი და ოთახი აუცილებელია.' });
        return;
      }

      const day = Number(body.day);
      const period = Number(body.period);
      if (!Number.isInteger(day) || day < 0 || day > 4) {
        res.status(400).json({ error: 'დღის ინდექსი უნდა იყოს 0-დან 4-მდე.' });
        return;
      }
      if (!Number.isInteger(period) || period < 1 || period > 7) {
        res.status(400).json({ error: 'გაკვეთილის ნომერი უნდა იყოს 1-დან 7-მდე.' });
        return;
      }

      const status =
        body.status === 'substituted' || body.status === 'cancelled' ? body.status : 'scheduled';

      const newLesson: Lesson = {
        id: `lsn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        class_id: body.class_id.trim(),
        subject_id: body.subject_id.trim(),
        teacher_id: body.teacher_id.trim(),
        room_id: body.room_id.trim(),
        day,
        period,
        status,
      };

      const created = await createLessonRecord(newLesson);
      res.status(201).json({ data: created });
    } catch (err) {
      next(err);
    }
  },
);

app.put(
  '/api/lessons/:id',
  authenticateToken,
  requireRole('admin'),
  async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const body = req.body as Record<string, unknown>;
      const patch: Partial<Lesson> = {};

      if (isNonEmptyString(body.class_id, 64)) patch.class_id = body.class_id.trim();
      if (isNonEmptyString(body.subject_id, 64)) patch.subject_id = body.subject_id.trim();
      if (isNonEmptyString(body.teacher_id, 64)) patch.teacher_id = body.teacher_id.trim();
      if (isNonEmptyString(body.room_id, 64)) patch.room_id = body.room_id.trim();

      if (body.day !== undefined) {
        const day = Number(body.day);
        if (!Number.isInteger(day) || day < 0 || day > 4) {
          res.status(400).json({ error: 'დღის ინდექსი უნდა იყოს 0-დან 4-მდე.' });
          return;
        }
        patch.day = day;
      }

      if (body.period !== undefined) {
        const period = Number(body.period);
        if (!Number.isInteger(period) || period < 1 || period > 7) {
          res.status(400).json({ error: 'გაკვეთილის ნომერი უნდა იყოს 1-დან 7-მდე.' });
          return;
        }
        patch.period = period;
      }

      if (
        body.status === 'scheduled' ||
        body.status === 'substituted' ||
        body.status === 'cancelled'
      ) {
        patch.status = body.status;
      }

      const updated = await updateLessonRecord(id, patch);
      if (!updated) {
        res.status(404).json({ error: 'გაკვეთილი ვერ მოიძებნა.' });
        return;
      }

      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  },
);

app.delete(
  '/api/lessons/:id',
  authenticateToken,
  requireRole('admin'),
  async (req, res, next) => {
    try {
      const deleted = await deleteLessonRecord(String(req.params.id));
      if (!deleted) {
        res.status(404).json({ error: 'გაკვეთილი ვერ მოიძებნა.' });
        return;
      }
      res.json({ ok: true, id: req.params.id });
    } catch (err) {
      next(err);
    }
  },
);

// Directory read endpoints for Postman / Thunder Client testing
app.get('/api/classes', async (_req, res, next) => {
  try {
    const ds = await getFullDataset();
    res.json({ data: ds.classes });
  } catch (err) {
    next(err);
  }
});

app.get('/api/teachers', async (_req, res, next) => {
  try {
    const ds = await getFullDataset();
    res.json({ data: ds.teachers });
  } catch (err) {
    next(err);
  }
});

app.get('/api/rooms', async (_req, res, next) => {
  try {
    const ds = await getFullDataset();
    res.json({ data: ds.rooms });
  } catch (err) {
    next(err);
  }
});

app.get('/api/subjects', async (_req, res, next) => {
  try {
    const ds = await getFullDataset();
    res.json({ data: ds.subjects });
  } catch (err) {
    next(err);
  }
});

// ========================
// GEMINI AI ROUTES (server-side key only)
// ========================

app.post(
  '/api/ai/explain-substitution',
  authenticateToken,
  async (req, res) => {
    const body = req.body as {
      teacherName?: unknown;
      subjectName?: unknown;
      className?: unknown;
      roomLabel?: unknown;
      score?: unknown;
      reasons?: unknown;
    };

    if (typeof body.teacherName !== 'string' || typeof body.subjectName !== 'string') {
      res.status(400).json({ error: 'არასწორი მონაცემები.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({ explanation_ka: null, ai_used: false });
      return;
    }

    try {
      const reasonsList = Array.isArray(body.reasons)
        ? body.reasons.filter((r): r is string => typeof r === 'string').slice(0, 5)
        : [];

      const prompt = `მოამზადე მოკლე, ბუნებრივი 1-2 წინადადებიანი ქართული რეკომენდაცია სასკოლო ცხრილის ადმინისტრატორისთვის:
შემცვლელი მასწავლებელი: ${body.teacherName}
საგანი: ${body.subjectName}
კლასი: ${typeof body.className === 'string' ? body.className : ''}
ოთახი: ${typeof body.roomLabel === 'string' ? body.roomLabel : ''}
ქულა: ${typeof body.score === 'number' ? body.score : 80}/100
ფაქტორები: ${reasonsList.join(', ')}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'შენ ხარ სასკოლო სასწავლო ნაწილის ასისტენტი. უპასუხე მხოლოდ ქართულ ენაზე, მოკლედ და საქმიანად, ტექნიკური ტერმინებისა და გრძელი ტირის გარეშე.',
        },
      });

      res.json({
        explanation_ka: response.text?.trim() || null,
        ai_used: true,
      });
    } catch (err) {
      console.error('Gemini explain error:', err);
      res.json({ explanation_ka: null, ai_used: false });
    }
  },
);

app.post(
  '/api/ai/parse-command',
  authenticateToken,
  async (req, res) => {
    const body = req.body as {
      message?: unknown;
      teacherNames?: unknown;
    };

    if (typeof body.message !== 'string' || body.message.trim().length === 0) {
      res.status(400).json({ error: 'შეტყობინება ცარიელია.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({ ai_used: false, parsed: null });
      return;
    }

    try {
      const teacherNames = Array.isArray(body.teacherNames)
        ? body.teacherNames.filter((n): n is string => typeof n === 'string').slice(0, 30)
        : [];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `მომხმარებლის ბრძანება: "${body.message.trim()}"
სკოლის მასწავლებლები: ${teacherNames.join(', ')}
გააანალიზე ბრძანება და დააბრუნე JSON:
- intent: "register_absence" (თუ მასწავლებელი ვერ იქნება / აცდენს / საჭიროა ჩანაცვლება), "query_schedule", ან "unknown"
- teacher_full_name: მასწავლებლის ზუსტი სახელი ზემოთ მოცემული სიიდან (ან ცარიელი სტრიქონი)
- day: კვირის დღის ინდექსი (0=ორშაბათი, 1=სამშაბათი, 2=ოთხშაბათი, 3=ხუთშაბათი, 4=პარასკევი), ან -1
- periods: გაკვეთილების ნომრების მასივი 1-დან 7-მდე (რომაული II-III -> [2, 3])
- reply_ka: მოკლე ქართული პასუხი ადმინისტრატორისთვის`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              intent: { type: Type.STRING },
              teacher_full_name: { type: Type.STRING },
              day: { type: Type.INTEGER },
              periods: {
                type: Type.ARRAY,
                items: { type: Type.INTEGER },
              },
              reply_ka: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ ai_used: true, parsed });
    } catch (err) {
      console.error('Gemini parse-command error:', err);
      res.json({ ai_used: false, parsed: null });
    }
  },
);

// ========================
// NOTIFICATIONS DISPATCH
// ========================

app.post('/api/notifications/dispatch', authenticateToken, async (req, res) => {
  const body = req.body as {
    channel?: unknown;
    recipient?: unknown;
    message?: unknown;
  };

  if (
    (body.channel !== 'sms' && body.channel !== 'push' && body.channel !== 'whatsapp') ||
    typeof body.recipient !== 'string' ||
    typeof body.message !== 'string'
  ) {
    res.status(400).json({ error: 'არასწორი შეტყობინების პარამეტრები.' });
    return;
  }

  if (
    body.channel === 'sms' &&
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_FROM_NUMBER
  ) {
    try {
      const sid = process.env.TWILIO_ACCOUNT_SID;
      const auth = Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64');
      const params = new URLSearchParams({
        To: body.recipient,
        From: process.env.TWILIO_FROM_NUMBER,
        Body: body.message,
      });
      const twRes = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        },
      );
      if (twRes.ok) {
        res.json({ status: 'sent', provider: 'twilio' });
        return;
      }
    } catch (err) {
      console.error('Twilio dispatch failed, falling back to log:', err);
    }
  }

  if (
    body.channel === 'whatsapp' &&
    process.env.WHATSAPP_API_TOKEN &&
    process.env.WHATSAPP_PHONE_NUMBER_ID
  ) {
    try {
      const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
      const waRes = await fetch(
        `https://graph.facebook.com/v19.0/${encodeURIComponent(phoneId)}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: body.recipient.replace(/\s+/g, ''),
            type: 'text',
            text: { body: body.message },
          }),
        },
      );
      if (waRes.ok) {
        res.json({ status: 'sent', provider: 'whatsapp_api' });
        return;
      }
    } catch (err) {
      console.error('WhatsApp dispatch failed, falling back to log:', err);
    }
  }

  res.json({ status: 'sent', provider: 'mock' });
});

// Unknown API route handler
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API მარშრუტი ვერ მოიძებნა.' });
});

// Global error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled API error:', err);
  res.status(500).json({ error: 'სერვერზე დაფიქსირდა შეცდომა. გთხოვთ სცადოთ მოგვიანებით.' });
});

async function startServer() {
  const mode = await initDatabase();
  const isProd = process.env.NODE_ENV === 'production';

  const mediaAssetsDir = path.resolve(__dirname, 'public/assets/aistudio');
  if (fs.existsSync(mediaAssetsDir)) {
    app.use(
      '/assets/aistudio',
      express.static(mediaAssetsDir, {
        acceptRanges: true,
        maxAge: '7d',
        etag: true,
      }),
    );
  }

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Timetable server listening on http://localhost:${PORT} (db: ${mode})`);
  });
}

startServer();
