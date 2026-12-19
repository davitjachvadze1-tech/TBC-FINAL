import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Move,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { DAYS_KA, DAYS_SHORT_KA, PERIOD_TIMES, ROMAN_PERIODS } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { detectLessonConflicts } from '../engine/conflicts';
import { Lesson } from '../types/timetable';

export const TimetableGrid: React.FC = () => {
  const {
    dataset,
    conflictsMap,
    moveLesson,
    addLesson,
    deleteLesson,
    updateLessonDirect,
  } = useApp();

  const [classFilter, setClassFilter] = useState<string>('cls_9b');
  const [teacherFilter, setTeacherFilter] = useState<string>('all');
  const [roomFilter, setRoomFilter] = useState<string>('all');
  const [mobileDay, setMobileDay] = useState<number>(0);

  const [draggedLessonId, setDraggedLessonId] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);

  // Accessible keyboard / modal editor for moving or adding lessons
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [moveDay, setMoveDay] = useState<number>(0);
  const [movePeriod, setMovePeriod] = useState<number>(1);
  const [editTeacherId, setEditTeacherId] = useState<string>('');
  const [editRoomId, setEditRoomId] = useState<string>('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [newClassId, setNewClassId] = useState('cls_9b');
  const [newSubjectId, setNewSubjectId] = useState('subj_math');
  const [newTeacherId, setNewTeacherId] = useState('t1');
  const [newRoomId, setNewRoomId] = useState('r_401');
  const [newDay, setNewDay] = useState(0);
  const [newPeriod, setNewPeriod] = useState(1);

  const filteredLessons = useMemo(() => {
    if (!dataset) return [];
    return dataset.lessons.filter((l) => {
      if (l.status === 'cancelled') return false;
      if (classFilter !== 'all' && l.class_id !== classFilter) return false;
      if (teacherFilter !== 'all' && l.teacher_id !== teacherFilter) return false;
      if (roomFilter !== 'all' && l.room_id !== roomFilter) return false;
      return true;
    });
  }, [classFilter, dataset, roomFilter, teacherFilter]);

  // Live preview conflicts when moving/editing a lesson in the modal
  const previewConflicts = useMemo(() => {
    if (!dataset || !editingLesson) return [];
    return detectLessonConflicts(
      {
        ...editingLesson,
        day: moveDay,
        period: movePeriod,
        teacher_id: editTeacherId || editingLesson.teacher_id,
        room_id: editRoomId || editingLesson.room_id,
      },
      {
        allLessons: dataset.lessons,
        availability: dataset.teacher_availability,
        subjects: dataset.subjects,
        rooms: dataset.rooms,
        teachers: dataset.teachers,
        profiles: dataset.profiles,
        classes: dataset.classes,
      },
    );
  }, [dataset, editRoomId, editTeacherId, editingLesson, moveDay, movePeriod]);

  if (!dataset) return null;

  const subjectMap = new Map(dataset.subjects.map((s) => [s.id, s]));
  const teacherMap = new Map(dataset.teachers.map((t) => [t.id, t]));
  const profileMap = new Map(dataset.profiles.map((p) => [p.id, p]));
  const roomMap = new Map(dataset.rooms.map((r) => [r.id, r]));
  const classMap = new Map(dataset.classes.map((c) => [c.id, c]));

  const allActiveConflicts = Object.entries(conflictsMap).filter(([id]) =>
    filteredLessons.some((l) => l.id === id),
  );

  const openLessonModal = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setMoveDay(lesson.day);
    setMovePeriod(lesson.period);
    setEditTeacherId(lesson.teacher_id);
    setEditRoomId(lesson.room_id);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLesson) return;
    if (
      editingLesson.day === moveDay &&
      editingLesson.period === movePeriod &&
      editingLesson.teacher_id === editTeacherId &&
      editingLesson.room_id === editRoomId
    ) {
      setEditingLesson(null);
      return;
    }

    if (
      editingLesson.teacher_id === editTeacherId &&
      editingLesson.room_id === editRoomId
    ) {
      await moveLesson(editingLesson.id, moveDay, movePeriod);
    } else {
      await updateLessonDirect({
        ...editingLesson,
        day: moveDay,
        period: movePeriod,
        teacher_id: editTeacherId,
        room_id: editRoomId,
      });
    }
    setEditingLesson(null);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addLesson({
      class_id: newClassId,
      subject_id: newSubjectId,
      teacher_id: newTeacherId,
      room_id: newRoomId,
      day: newDay,
      period: newPeriod,
      status: 'scheduled',
    });
    setShowAddModal(false);
  };

  const handleDropOnCell = async (day: number, period: number) => {
    setDragOverSlot(null);
    if (!draggedLessonId) return;
    await moveLesson(draggedLessonId, day, period);
    setDraggedLessonId(null);
  };

  const renderLessonCard = (lesson: Lesson) => {
    const subj = subjectMap.get(lesson.subject_id);
    const teacher = teacherMap.get(lesson.teacher_id);
    const prof = teacher ? profileMap.get(teacher.profile_id) : undefined;
    const room = roomMap.get(lesson.room_id);
    const cls = classMap.get(lesson.class_id);
    const conflicts = conflictsMap[lesson.id] ?? [];
    const hasError = conflicts.some((c) => c.severity === 'error');
    const hasWarning = conflicts.some((c) => c.severity === 'warning');
    const isSub = lesson.status === 'substituted';

    return (
      <div
        key={lesson.id}
        draggable
        onDragStart={() => setDraggedLessonId(lesson.id)}
        onDragEnd={() => {
          setDraggedLessonId(null);
          setDragOverSlot(null);
        }}
        className={`group rounded-xl p-2.5 border text-left transition-all cursor-grab active:cursor-grabbing ${
          hasError
            ? 'bg-rose-500/20 border-rose-500 text-rose-950 dark:text-rose-100'
            : hasWarning
              ? 'bg-amber-500/15 border-amber-400 text-amber-950 dark:text-amber-100'
              : isSub
                ? 'bg-pink-300/85 dark:bg-pink-200 border-pink-400 text-slate-900'
                : 'bg-violet-600/15 dark:bg-violet-600/45 border-violet-400/50 text-slate-900 dark:text-white hover:border-violet-300'
        }`}
      >
        <div className="flex items-start justify-between gap-1.5">
          <div className="min-w-0">
            <div className="font-semibold text-xs sm:text-sm leading-snug truncate">
              {subj?.name_ka}
            </div>
            <div
              className={`text-[11px] truncate mt-0.5 ${
                isSub
                  ? 'text-slate-800 font-medium'
                  : 'text-slate-600 dark:text-[#C4B5FD]'
              }`}
            >
              {cls?.name} · ოთახი {room?.number}
            </div>
            <div
              className={`text-[11px] truncate ${
                isSub ? 'text-slate-700' : 'text-slate-500 dark:text-[#B9A7E8]'
              }`}
            >
              {prof?.full_name}
              {isSub ? ' (ჩანაცვლება)' : ''}
            </div>
          </div>

          <button
            type="button"
            onClick={() => openLessonModal(lesson)}
            aria-label={`გაკვეთილის გადატანა ან რედაქტირება: ${subj?.name_ka}`}
            className="p-1.5 rounded-lg opacity-80 group-hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/15 transition-opacity shrink-0 no-print cursor-pointer"
          >
            <Move className="w-3.5 h-3.5" />
          </button>
        </div>

        {conflicts.length > 0 && (
          <div className="mt-2 pt-1.5 border-t border-rose-500/40 space-y-1">
            {conflicts.map((c, idx) => (
              <div
                key={idx}
                className="text-[11px] leading-tight flex items-start gap-1 font-medium text-rose-700 dark:text-rose-200"
              >
                <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                <span>{c.message_ka}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Filter & Action Toolbar */}
      <div className="smart-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div>
            <label htmlFor="filter-class" className="block text-xs text-slate-600 dark:text-[#B9A7E8] mb-1">
              კლასი
            </label>
            <select
              id="filter-class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm text-slate-900 dark:text-white"
            >
              <option value="all">ყველა კლასი</option>
              {dataset.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  კლასი {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-teacher" className="block text-xs text-slate-600 dark:text-[#B9A7E8] mb-1">
              მასწავლებელი
            </label>
            <select
              id="filter-teacher"
              value={teacherFilter}
              onChange={(e) => setTeacherFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm text-slate-900 dark:text-white"
            >
              <option value="all">ყველა მასწავლებელი</option>
              {dataset.teachers.map((t) => {
                const prof = profileMap.get(t.profile_id);
                return (
                  <option key={t.id} value={t.id}>
                    {prof?.full_name}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label htmlFor="filter-room" className="block text-xs text-slate-600 dark:text-[#B9A7E8] mb-1">
              ოთახი
            </label>
            <select
              id="filter-room"
              value={roomFilter}
              onChange={(e) => setRoomFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm text-slate-900 dark:text-white"
            >
              <option value="all">ყველა ოთახი</option>
              {dataset.rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  ოთახი {r.number} ({r.building})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold hover:from-violet-500 hover:to-purple-500 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>გაკვეთილის დამატება</span>
          </button>
        </div>
      </div>

      {/* Conflict Alert Summary */}
      {allActiveConflicts.length > 0 && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/60 text-rose-900 dark:text-rose-100 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div className="text-sm">
            <div className="font-bold">
              ნაპოვნია {allActiveConflicts.length} კონფლიქტური გაკვეთილი მიმდინარე ხედში
            </div>
            <p className="mt-0.5 opacity-90">
              გადაიტანეთ წითლად მონიშნული გაკვეთილი თავისუფალ უჯრაში ან გამოიყენეთ „გადატანა“ ღილაკი.
            </p>
          </div>
        </div>
      )}

      {/* Mobile Day-by-Day List (< md) */}
      <div className="md:hidden space-y-4">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-violet-100/80 dark:bg-[#160932]">
          {DAYS_SHORT_KA.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setMobileDay(idx)}
              className={`min-h-[44px] flex-1 rounded-lg text-xs font-semibold transition-colors ${
                mobileDay === idx
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-700 dark:text-[#C4B5FD]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {PERIOD_TIMES.map((pt) => {
            const slotLessons = filteredLessons.filter(
              (l) => l.day === mobileDay && l.period === pt.period,
            );
            return (
              <div key={pt.period} className="smart-card p-3.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#B9A7E8] mb-2 tabular-nums">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {ROMAN_PERIODS[pt.period - 1]} გაკვეთილი
                  </span>
                  <span>
                    {pt.start_time} – {pt.end_time}
                  </span>
                </div>
                {slotLessons.length > 0 ? (
                  <div className="space-y-2">{slotLessons.map(renderLessonCard)}</div>
                ) : (
                  <div className="text-xs text-slate-400 dark:text-[#B9A7E8]/60 py-2">
                    თავისუფალი საათი
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tablet & Desktop 5x7 Grid inside contained horizontal scroll */}
      <div className="hidden md:block smart-card p-4 overflow-x-auto">
        <div className="text-xs text-slate-600 dark:text-[#B9A7E8] mb-3 flex items-center justify-between no-print">
          <span>
            გადაათრიეთ გაკვეთილი სხვა დღესა და საათზე, ან დააჭირეთ ღილაკს კლავიატურით გადასატანად.
          </span>
          <span className="tabular-nums">ნაჩვენებია: {filteredLessons.length} გაკვეთილი</span>
        </div>

        <table className="w-full min-w-[780px] border-separate border-spacing-2">
          <thead>
            <tr>
              <th className="w-24 text-left text-xs font-semibold text-slate-600 dark:text-[#B9A7E8] px-2 py-2">
                საათი
              </th>
              {DAYS_KA.map((dayName) => (
                <th
                  key={dayName}
                  className="text-center text-sm font-bold text-slate-900 dark:text-white px-2 py-2"
                >
                  {dayName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERIOD_TIMES.map((pt) => (
              <tr key={pt.period}>
                <td className="align-top px-2 py-2">
                  <div className="font-bold text-sm text-slate-900 dark:text-white tabular-nums">
                    {ROMAN_PERIODS[pt.period - 1]}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-[#B9A7E8]">
                    {pt.start_time}
                    <br />
                    {pt.end_time}
                  </div>
                </td>

                {[0, 1, 2, 3, 4].map((dayIdx) => {
                  const slotKey = `${dayIdx}_${pt.period}`;
                  const cellLessons = filteredLessons.filter(
                    (l) => l.day === dayIdx && l.period === pt.period,
                  );
                  const isDragOver = dragOverSlot === slotKey;

                  return (
                    <td
                      key={slotKey}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverSlot(slotKey);
                      }}
                      onDragLeave={() => setDragOverSlot(null)}
                      onDrop={() => handleDropOnCell(dayIdx, pt.period)}
                      className={`align-top min-w-[140px] min-h-[82px] p-1.5 rounded-xl border transition-colors ${
                        isDragOver
                          ? 'border-violet-400 bg-violet-500/20'
                          : 'border-violet-300/25 dark:border-violet-400/20 bg-white/40 dark:bg-[#13072C]/40'
                      }`}
                    >
                      {cellLessons.length > 0 ? (
                        <div className="space-y-1.5">{cellLessons.map(renderLessonCard)}</div>
                      ) : (
                        <div className="h-14 flex items-center justify-center text-[11px] text-slate-400 dark:text-[#B9A7E8]/40">
                          თავისუფალი
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Accessible Move / Edit Lesson Modal */}
      {editingLesson && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-lesson-title"
        >
          <div className="smart-card max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="edit-lesson-title" className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ArrowUpDown className="w-5 h-5 text-violet-400" />
                <span>გაკვეთილის გადატანა / რედაქტირება</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingLesson(null)}
                className="p-2 rounded-lg hover:bg-violet-500/20 cursor-pointer"
                aria-label="დახურვა"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="text-sm text-slate-600 dark:text-[#C4B5FD]">
                {classMap.get(editingLesson.class_id)?.name} კლასი ·{' '}
                {subjectMap.get(editingLesson.subject_id)?.name_ka}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="move-day" className="block text-xs mb-1 text-slate-600 dark:text-[#B9A7E8]">
                    დღე
                  </label>
                  <select
                    id="move-day"
                    value={moveDay}
                    onChange={(e) => setMoveDay(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm text-slate-900 dark:text-white"
                  >
                    {DAYS_KA.map((d, idx) => (
                      <option key={d} value={idx}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="move-period" className="block text-xs mb-1 text-slate-600 dark:text-[#B9A7E8]">
                    გაკვეთილი
                  </label>
                  <select
                    id="move-period"
                    value={movePeriod}
                    onChange={(e) => setMovePeriod(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm text-slate-900 dark:text-white"
                  >
                    {PERIOD_TIMES.map((pt) => (
                      <option key={pt.period} value={pt.period}>
                        {ROMAN_PERIODS[pt.period - 1]} ({pt.start_time})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="edit-teacher" className="block text-xs mb-1 text-slate-600 dark:text-[#B9A7E8]">
                  მასწავლებელი
                </label>
                <select
                  id="edit-teacher"
                  value={editTeacherId}
                  onChange={(e) => setEditTeacherId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm text-slate-900 dark:text-white"
                >
                  {dataset.teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {profileMap.get(t.profile_id)?.full_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="edit-room" className="block text-xs mb-1 text-slate-600 dark:text-[#B9A7E8]">
                  ოთახი
                </label>
                <select
                  id="edit-room"
                  value={editRoomId}
                  onChange={(e) => setEditRoomId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm text-slate-900 dark:text-white"
                >
                  {dataset.rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      ოთახი {r.number} ({r.building})
                    </option>
                  ))}
                </select>
              </div>

              {previewConflicts.length > 0 && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/50 space-y-1">
                  {previewConflicts.map((c, idx) => (
                    <div key={idx} className="text-xs text-rose-700 dark:text-rose-200 flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{c.message_ka}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={async () => {
                    await deleteLesson(editingLesson.id);
                    setEditingLesson(null);
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-rose-400/50 text-rose-600 dark:text-rose-300 hover:bg-rose-500/15 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>წაშლა</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingLesson(null)}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-violet-400/40 text-sm font-medium cursor-pointer"
                  >
                    გაუქმება
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold hover:from-violet-500 hover:to-purple-500 cursor-pointer"
                  >
                    შენახვა
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Lesson Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-lesson-title"
        >
          <div className="smart-card max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="add-lesson-title" className="text-lg font-bold text-slate-900 dark:text-white">
                ახალი გაკვეთილის დამატება
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg hover:bg-violet-500/20 cursor-pointer"
                aria-label="დახურვა"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1">კლასი</label>
                  <select
                    value={newClassId}
                    onChange={(e) => setNewClassId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                  >
                    {dataset.classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs mb-1">საგანი</label>
                  <select
                    value={newSubjectId}
                    onChange={(e) => setNewSubjectId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                  >
                    {dataset.subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name_ka}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1">მასწავლებელი</label>
                  <select
                    value={newTeacherId}
                    onChange={(e) => setNewTeacherId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                  >
                    {dataset.teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {profileMap.get(t.profile_id)?.full_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs mb-1">ოთახი</label>
                  <select
                    value={newRoomId}
                    onChange={(e) => setNewRoomId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                  >
                    {dataset.rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.number} ({r.building})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1">დღე</label>
                  <select
                    value={newDay}
                    onChange={(e) => setNewDay(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                  >
                    {DAYS_KA.map((d, i) => (
                      <option key={d} value={i}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs mb-1">საათი</label>
                  <select
                    value={newPeriod}
                    onChange={(e) => setNewPeriod(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#13072C] border border-violet-300 dark:border-violet-400/40 text-sm"
                  >
                    {PERIOD_TIMES.map((pt) => (
                      <option key={pt.period} value={pt.period}>
                        {ROMAN_PERIODS[pt.period - 1]} ({pt.start_time})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-violet-400/40 text-sm cursor-pointer"
                >
                  გაუქმება
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold cursor-pointer"
                >
                  დამატება
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
