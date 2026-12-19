import mongoose, { Schema } from 'mongoose';

const userSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    full_name: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['admin', 'teacher', 'student_parent'],
      required: true,
      default: 'student_parent',
    },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '+995 599 00 00 00', trim: true },
    class_id: { type: String },
    approved: { type: Boolean, default: false },
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true, versionKey: false },
);

const teacherSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    profile_id: { type: String, required: true, index: true },
    subjects: { type: [String], default: [] },
    max_hours_per_week: { type: Number, required: true, min: 1, max: 40, default: 22 },
    building_id: { type: String, required: true, default: 'კორპუსი A' },
  },
  { timestamps: true, versionKey: false },
);

const roomSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    number: { type: String, required: true, trim: true },
    building: { type: String, required: true, trim: true },
    floor: { type: Number, required: true, min: 1, max: 10 },
    type: {
      type: String,
      enum: ['regular', 'lab', 'gym', 'library'],
      required: true,
      default: 'regular',
    },
  },
  { timestamps: true, versionKey: false },
);

const subjectSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name_ka: { type: String, required: true, trim: true },
    is_heavy: { type: Boolean, default: false },
    required_room_type: {
      type: String,
      enum: ['regular', 'lab', 'gym', 'library'],
      default: 'regular',
    },
  },
  { timestamps: true, versionKey: false },
);

const schoolClassSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    grade: { type: Number, required: true, min: 1, max: 12 },
    homeroom_room_id: { type: String, required: true },
  },
  { timestamps: true, versionKey: false },
);

const teacherAvailabilitySchema = new Schema(
  {
    teacher_id: { type: String, required: true, index: true },
    day: { type: Number, required: true, min: 0, max: 4 },
    period: { type: Number, required: true, min: 1, max: 7 },
    is_available: { type: Boolean, default: true },
  },
  { timestamps: false, versionKey: false },
);
teacherAvailabilitySchema.index({ teacher_id: 1, day: 1, period: 1 }, { unique: true });

const lessonSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    class_id: { type: String, required: true, index: true },
    subject_id: { type: String, required: true },
    teacher_id: { type: String, required: true, index: true },
    room_id: { type: String, required: true },
    day: { type: Number, required: true, min: 0, max: 4 },
    period: { type: Number, required: true, min: 1, max: 7 },
    status: {
      type: String,
      enum: ['scheduled', 'substituted', 'cancelled'],
      default: 'scheduled',
    },
    original_teacher_id: { type: String },
  },
  { timestamps: true, versionKey: false },
);

const absenceSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    teacher_id: { type: String, required: true, index: true },
    date: { type: String, required: true },
    day: { type: Number, required: true, min: 0, max: 4 },
    periods: { type: [Number], required: true },
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    created_at: { type: String, required: true },
  },
  { versionKey: false },
);

const substitutionSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    absence_id: { type: String, required: true, index: true },
    lesson_id: { type: String, required: true, index: true },
    proposed_teacher_id: { type: String, required: true },
    proposed_room_id: { type: String, required: true },
    score: { type: Number, required: true },
    breakdown: {
      type: [
        {
          label_ka: { type: String, required: true },
          points: { type: Number, required: true },
          positive: { type: Boolean, required: true },
        },
      ],
      default: [],
    },
    ai_explanation_ka: { type: String },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    decided_by: { type: String },
    decided_at: { type: String },
  },
  { timestamps: true, versionKey: false },
);

const notificationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    channel: {
      type: String,
      enum: ['sms', 'push', 'whatsapp'],
      required: true,
    },
    recipient: { type: String, required: true },
    recipient_role: {
      type: String,
      enum: ['admin', 'teacher', 'student_parent'],
    },
    message: { type: String, required: true },
    sent_at: { type: String, required: true },
    status: {
      type: String,
      enum: ['sent', 'pending', 'failed'],
      default: 'sent',
    },
    provider: {
      type: String,
      enum: ['mock', 'twilio', 'whatsapp_api'],
      default: 'mock',
    },
  },
  { versionKey: false },
);

const changeLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    action_ka: { type: String, required: true },
    actor_name: { type: String, required: true },
    actor_id: { type: String, required: true },
    timestamp: { type: String, required: true },
    previous_lessons: { type: [Schema.Types.Mixed], default: [] },
    next_lessons: { type: [Schema.Types.Mixed], default: [] },
  },
  { versionKey: false },
);

export const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
export const TeacherModel = mongoose.models.Teacher || mongoose.model('Teacher', teacherSchema);
export const RoomModel = mongoose.models.Room || mongoose.model('Room', roomSchema);
export const SubjectModel = mongoose.models.Subject || mongoose.model('Subject', subjectSchema);
export const SchoolClassModel =
  mongoose.models.SchoolClass || mongoose.model('SchoolClass', schoolClassSchema);
export const TeacherAvailabilityModel =
  mongoose.models.TeacherAvailability ||
  mongoose.model('TeacherAvailability', teacherAvailabilitySchema);
export const LessonModel = mongoose.models.Lesson || mongoose.model('Lesson', lessonSchema);
export const AbsenceModel = mongoose.models.Absence || mongoose.model('Absence', absenceSchema);
export const SubstitutionModel =
  mongoose.models.Substitution || mongoose.model('Substitution', substitutionSchema);
export const NotificationModel =
  mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
export const ChangeLogModel =
  mongoose.models.ChangeLog || mongoose.model('ChangeLog', changeLogSchema);
