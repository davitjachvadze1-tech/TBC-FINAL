import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { createSeedData } from '../src/data/seedData.ts';
import type {
  Absence,
  ChangeLogEntry,
  Lesson,
  NotificationItem,
  Profile,
  Room,
  SchoolClass,
  Subject,
  Substitution,
  Teacher,
  TeacherAvailability,
  TimetableDataset,
} from '../src/types/timetable.ts';
import {
  AbsenceModel,
  ChangeLogModel,
  LessonModel,
  NotificationModel,
  RoomModel,
  SchoolClassModel,
  SubjectModel,
  SubstitutionModel,
  TeacherAvailabilityModel,
  TeacherModel,
  UserModel,
} from './models/schemas.ts';

export type DbMode = 'mongodb' | 'memory';

interface StoredUser extends Profile {
  passwordHash: string;
}

const SALT_ROUNDS = 8;
const DEMO_SEED_PASS =
  process.env.DEMO_SEED_PASSWORD && process.env.DEMO_SEED_PASSWORD.trim().length >= 6
    ? process.env.DEMO_SEED_PASSWORD.trim()
    : 'skola2026';

let activeMode: DbMode = 'memory';
let memoryDataset: TimetableDataset | null = null;
let memoryUsers: Map<string, StoredUser> = new Map();

// Ephemeral HMAC cache speeds up repeated bcrypt verifications on low-CPU containers without storing plaintext
const VERIFY_CACHE_SECRET = crypto.randomBytes(32);
const VERIFY_CACHE_TTL_MS = 15 * 60 * 1000;
const VERIFY_CACHE_MAX_SIZE = 500;
const verifiedCredentialCache = new Map<string, number>();

function makeCredentialCacheKey(plain: string, hash: string): string {
  return crypto
    .createHmac('sha256', VERIFY_CACHE_SECRET)
    .update(`${hash}\0${plain}`)
    .digest('hex');
}

function clearVerifiedCredentialCache(): void {
  verifiedCredentialCache.clear();
}

function stripMongoFields<T extends Record<string, unknown>>(doc: T): T {
  const copy = { ...doc };
  delete copy._id;
  delete copy.__v;
  delete copy.createdAt;
  delete copy.updatedAt;
  delete copy.passwordHash;
  return copy;
}

function buildPublicProfile(u: Profile | StoredUser): Profile {
  return {
    id: u.id,
    full_name: u.full_name,
    role: u.role,
    email: u.email,
    phone: u.phone,
    class_id: u.class_id,
    approved: u.approved,
  };
}

export function getDbMode(): DbMode {
  return activeMode;
}

export async function initDatabase(): Promise<DbMode> {
  const seed = createSeedData();

  const uri = process.env.MONGODB_URI?.trim();
  if (uri && (uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://'))) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      activeMode = 'mongodb';
      console.log('Connected to MongoDB Atlas via Mongoose.');

      const existingLessons = await LessonModel.countDocuments();
      if (existingLessons === 0) {
        const demoHash = await bcrypt.hash(DEMO_SEED_PASS, SALT_ROUNDS);
        await seedMongoDatabase(seed, demoHash);
      }
      return activeMode;
    } catch (err) {
      console.warn(
        'MongoDB connection unavailable, running with in-memory fallback store:',
        err instanceof Error ? err.message : err,
      );
    }
  }

  const demoHash = await bcrypt.hash(DEMO_SEED_PASS, SALT_ROUNDS);
  activeMode = 'memory';
  memoryDataset = seed;
  memoryUsers = new Map(
    seed.profiles.map((p) => [
      p.email.toLowerCase(),
      { ...p, email: p.email.toLowerCase(), passwordHash: demoHash },
    ]),
  );
  return activeMode;
}

async function seedMongoDatabase(seed: TimetableDataset, demoHash: string): Promise<void> {
  await Promise.all([
    UserModel.deleteMany({}),
    TeacherModel.deleteMany({}),
    RoomModel.deleteMany({}),
    SubjectModel.deleteMany({}),
    SchoolClassModel.deleteMany({}),
    TeacherAvailabilityModel.deleteMany({}),
    LessonModel.deleteMany({}),
    AbsenceModel.deleteMany({}),
    SubstitutionModel.deleteMany({}),
    NotificationModel.deleteMany({}),
    ChangeLogModel.deleteMany({}),
  ]);

  await Promise.all([
    UserModel.insertMany(
      seed.profiles.map((p) => ({
        ...p,
        email: p.email.toLowerCase(),
        passwordHash: demoHash,
      })),
    ),
    TeacherModel.insertMany(seed.teachers),
    RoomModel.insertMany(seed.rooms),
    SubjectModel.insertMany(seed.subjects),
    SchoolClassModel.insertMany(seed.classes),
    TeacherAvailabilityModel.insertMany(seed.teacher_availability),
    LessonModel.insertMany(seed.lessons),
    AbsenceModel.insertMany(seed.absences),
    SubstitutionModel.insertMany(seed.substitutions),
    NotificationModel.insertMany(seed.notifications),
    ChangeLogModel.insertMany(seed.change_logs),
  ]);
}

export async function resetDatabaseToSeed(): Promise<TimetableDataset> {
  clearVerifiedCredentialCache();
  const seed = createSeedData();
  const demoHash = await bcrypt.hash(DEMO_SEED_PASS, SALT_ROUNDS);

  if (activeMode === 'mongodb') {
    await seedMongoDatabase(seed, demoHash);
    return getFullDataset();
  }

  memoryDataset = seed;
  memoryUsers = new Map(
    seed.profiles.map((p) => [
      p.email.toLowerCase(),
      { ...p, email: p.email.toLowerCase(), passwordHash: demoHash },
    ]),
  );
  return seed;
}

export async function findUserWithPasswordByEmail(
  email: string,
): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  if (activeMode === 'mongodb') {
    const doc = await UserModel.findOne({ email: normalized })
      .select('+passwordHash')
      .lean();
    if (!doc) return null;
    const raw = doc as unknown as Record<string, unknown>;
    return {
      id: String(raw.id),
      full_name: String(raw.full_name),
      role: raw.role as Profile['role'],
      email: String(raw.email),
      phone: String(raw.phone ?? ''),
      class_id: typeof raw.class_id === 'string' ? raw.class_id : undefined,
      approved: Boolean(raw.approved),
      passwordHash: String(raw.passwordHash),
    };
  }
  return memoryUsers.get(normalized) ?? null;
}

export async function findUserById(id: string): Promise<Profile | null> {
  if (activeMode === 'mongodb') {
    const doc = await UserModel.findOne({ id }).lean();
    if (!doc) return null;
    return buildPublicProfile(stripMongoFields(doc as Record<string, unknown>) as unknown as Profile);
  }
  const found = memoryDataset?.profiles.find((p) => p.id === id);
  return found ? buildPublicProfile(found) : null;
}

export async function createUserAccount(params: {
  full_name: string;
  email: string;
  phone: string;
  class_id?: string;
  password: string;
  role?: Profile['role'];
  approved?: boolean;
}): Promise<Profile> {
  const passwordHash = await bcrypt.hash(params.password, SALT_ROUNDS);
  const emailLower = params.email.trim().toLowerCase();
  const profile: Profile = {
    id: `prof_s_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    full_name: params.full_name.trim(),
    role: params.role ?? 'student_parent',
    email: emailLower,
    phone: params.phone.trim(),
    class_id: params.class_id,
    approved: params.approved ?? false,
  };

  if (activeMode === 'mongodb') {
    await UserModel.create({ ...profile, passwordHash });
    return profile;
  }

  memoryUsers.set(emailLower, { ...profile, passwordHash });
  if (memoryDataset) {
    memoryDataset.profiles = [...memoryDataset.profiles, profile];
  }
  return profile;
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  const now = Date.now();
  const cacheKey = makeCredentialCacheKey(plain, hash);
  const cachedExpiry = verifiedCredentialCache.get(cacheKey);
  if (cachedExpiry !== undefined) {
    if (cachedExpiry > now) {
      return true;
    }
    verifiedCredentialCache.delete(cacheKey);
  }

  const matched = await bcrypt.compare(plain, hash);
  if (matched) {
    if (verifiedCredentialCache.size >= VERIFY_CACHE_MAX_SIZE) {
      const oldestKey = verifiedCredentialCache.keys().next().value;
      if (oldestKey !== undefined) verifiedCredentialCache.delete(oldestKey);
    }
    verifiedCredentialCache.set(cacheKey, now + VERIFY_CACHE_TTL_MS);
  }
  return matched;
}

export async function getFullDataset(): Promise<TimetableDataset> {
  const baseTimeSlots = createSeedData().time_slots;

  if (activeMode === 'mongodb') {
    const [
      profiles,
      teachers,
      rooms,
      subjects,
      classes,
      availability,
      lessons,
      absences,
      substitutions,
      notifications,
      changeLogs,
    ] = await Promise.all([
      UserModel.find().lean(),
      TeacherModel.find().lean(),
      RoomModel.find().lean(),
      SubjectModel.find().lean(),
      SchoolClassModel.find().lean(),
      TeacherAvailabilityModel.find().lean(),
      LessonModel.find().lean(),
      AbsenceModel.find().sort({ created_at: -1 }).lean(),
      SubstitutionModel.find().lean(),
      NotificationModel.find().sort({ sent_at: -1 }).lean(),
      ChangeLogModel.find().sort({ timestamp: -1 }).limit(30).lean(),
    ]);

    return {
      profiles: profiles.map((p) =>
        buildPublicProfile(stripMongoFields(p as Record<string, unknown>) as unknown as Profile),
      ),
      teachers: teachers.map((t) => stripMongoFields(t as Record<string, unknown>) as unknown as Teacher),
      rooms: rooms.map((r) => stripMongoFields(r as Record<string, unknown>) as unknown as Room),
      subjects: subjects.map((s) => stripMongoFields(s as Record<string, unknown>) as unknown as Subject),
      classes: classes.map((c) => stripMongoFields(c as Record<string, unknown>) as unknown as SchoolClass),
      time_slots: baseTimeSlots,
      teacher_availability: availability.map(
        (a) => stripMongoFields(a as Record<string, unknown>) as unknown as TeacherAvailability,
      ),
      lessons: lessons.map((l) => stripMongoFields(l as Record<string, unknown>) as unknown as Lesson),
      absences: absences.map((a) => stripMongoFields(a as Record<string, unknown>) as unknown as Absence),
      substitutions: substitutions.map(
        (s) => stripMongoFields(s as Record<string, unknown>) as unknown as Substitution,
      ),
      notifications: notifications.map(
        (n) => stripMongoFields(n as Record<string, unknown>) as unknown as NotificationItem,
      ),
      change_logs: changeLogs.map(
        (c) => stripMongoFields(c as Record<string, unknown>) as unknown as ChangeLogEntry,
      ),
    };
  }

  return memoryDataset ?? createSeedData();
}

export async function listLessons(): Promise<Lesson[]> {
  if (activeMode === 'mongodb') {
    const docs = await LessonModel.find().lean();
    return docs.map((d) => stripMongoFields(d as Record<string, unknown>) as unknown as Lesson);
  }
  return memoryDataset?.lessons ?? [];
}

export async function getLessonById(id: string): Promise<Lesson | null> {
  if (activeMode === 'mongodb') {
    const doc = await LessonModel.findOne({ id }).lean();
    return doc ? (stripMongoFields(doc as Record<string, unknown>) as unknown as Lesson) : null;
  }
  return memoryDataset?.lessons.find((l) => l.id === id) ?? null;
}

export async function createLessonRecord(lesson: Lesson): Promise<Lesson> {
  if (activeMode === 'mongodb') {
    await LessonModel.create(lesson);
    return lesson;
  }
  if (memoryDataset) {
    memoryDataset.lessons = [...memoryDataset.lessons, lesson];
  }
  return lesson;
}

export async function updateLessonRecord(id: string, patch: Partial<Lesson>): Promise<Lesson | null> {
  if (activeMode === 'mongodb') {
    const updated = await LessonModel.findOneAndUpdate(
      { id },
      { $set: patch },
      { new: true },
    ).lean();
    return updated
      ? (stripMongoFields(updated as Record<string, unknown>) as unknown as Lesson)
      : null;
  }
  if (!memoryDataset) return null;
  const idx = memoryDataset.lessons.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  const next: Lesson = { ...memoryDataset.lessons[idx], ...patch, id };
  memoryDataset.lessons = [
    ...memoryDataset.lessons.slice(0, idx),
    next,
    ...memoryDataset.lessons.slice(idx + 1),
  ];
  return next;
}

export async function deleteLessonRecord(id: string): Promise<boolean> {
  if (activeMode === 'mongodb') {
    const res = await LessonModel.deleteOne({ id });
    return (res.deletedCount ?? 0) > 0;
  }
  if (!memoryDataset) return false;
  const before = memoryDataset.lessons.length;
  memoryDataset.lessons = memoryDataset.lessons.filter((l) => l.id !== id);
  return memoryDataset.lessons.length < before;
}

export async function replaceFullDataset(next: TimetableDataset): Promise<void> {
  clearVerifiedCredentialCache();
  if (activeMode === 'mongodb') {
    const existingUsers = await UserModel.find().select('+passwordHash').lean();
    const hashMap = new Map<string, string>();
    for (const u of existingUsers) {
      const raw = u as unknown as Record<string, unknown>;
      hashMap.set(String(raw.email).toLowerCase(), String(raw.passwordHash));
    }
    const fallbackHash = await bcrypt.hash(DEMO_SEED_PASS, SALT_ROUNDS);

    await Promise.all([
      UserModel.deleteMany({}),
      TeacherModel.deleteMany({}),
      RoomModel.deleteMany({}),
      SubjectModel.deleteMany({}),
      SchoolClassModel.deleteMany({}),
      TeacherAvailabilityModel.deleteMany({}),
      LessonModel.deleteMany({}),
      AbsenceModel.deleteMany({}),
      SubstitutionModel.deleteMany({}),
      NotificationModel.deleteMany({}),
      ChangeLogModel.deleteMany({}),
    ]);

    await Promise.all([
      UserModel.insertMany(
        next.profiles.map((p) => ({
          ...p,
          email: p.email.toLowerCase(),
          passwordHash: hashMap.get(p.email.toLowerCase()) ?? fallbackHash,
        })),
      ),
      TeacherModel.insertMany(next.teachers),
      RoomModel.insertMany(next.rooms),
      SubjectModel.insertMany(next.subjects),
      SchoolClassModel.insertMany(next.classes),
      TeacherAvailabilityModel.insertMany(next.teacher_availability),
      LessonModel.insertMany(next.lessons),
      AbsenceModel.insertMany(next.absences),
      SubstitutionModel.insertMany(next.substitutions),
      NotificationModel.insertMany(next.notifications),
      ChangeLogModel.insertMany(next.change_logs.slice(0, 30)),
    ]);
    return;
  }

  const fallbackHash = await bcrypt.hash(DEMO_SEED_PASS, SALT_ROUNDS);
  const nextUsers = new Map<string, StoredUser>();
  for (const p of next.profiles) {
    const emailLower = p.email.toLowerCase();
    const prevHash = memoryUsers.get(emailLower)?.passwordHash ?? fallbackHash;
    nextUsers.set(emailLower, { ...p, email: emailLower, passwordHash: prevHash });
  }
  memoryUsers = nextUsers;
  memoryDataset = next;
}
