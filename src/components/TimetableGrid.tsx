import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Move,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { DAYS_KA, DAYS_SHORT_KA, PERIOD_TIMES, ROMAN_PERIODS } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { detectLessonConflicts } from '../engine/conflicts';
import { Lesson } from '../types/timetable';

const SUBJECT_BLOCK_STYLES = [
  'bg-[#8B5CF6]/14 border-[#8B5CF6]/35 text-[#4C1D95] dark:bg-[#8B5CF6]/22 dark:border-[#8B5CF6]/42 dark:text-[#EDE9FE] hover:border-[#A855F7]',
  'bg-blue-500/12 border-blue-400/35 text-blue-900 dark:bg-blue-500/20 dark:border-blue-400/40 dark:text-blue-100 hover:border-blue-300',
  'bg-emerald-500/12 border-emerald-400/35 text-emerald-900 dark:bg-emerald-500/18 dark:border-emerald-400/38 dark:text-emerald-100 hover:border-emerald-300',
  'bg-cyan-500/12 border-cyan-400/35 text-cyan-900 dark:bg-cyan-500/18 dark:border-cyan-400/38 dark:text-cyan-100 hover:border-cyan-300',
  'bg-amber-500/12 border-amber-400/35 text-amber-900 dark:bg-amber-500/18 dark:border-amber-400/38 dark:text-amber-100 hover:border-amber-300',
  'bg-pink-500/12 border-pink-400/35 text-pink-900 dark:bg-pink-500/18 dark:border-pink-400/38 dark:text-pink-100 hover:border-pink-300',
];

function getSubjectBlockClass(subjectId: string): string {
  let hash = 0;
  for (let i = 0; i < subjectId.length; i++) {
    hash = (hash + subjectId.charCodeAt(i)) % SUBJECT_BLOCK_STYLES.length;
  }
  return SUBJECT_BLOCK_STYLES[hash];
}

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
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileDay, setMobileDay] = useState<number>(0);

  const [draggedLessonId, setDraggedLessonId] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);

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

  const subjectMap = useMemo(
    () => new Map((dataset?.subjects ?? []).map((s) => [s.id, s])),
    [dataset?.subjects],
  );
  const teacherMap = useMemo(
    () => new Map((dataset?.teachers ?? []).map((t) => [t.id, t])),
    [dataset?.teachers],
  );
  const profileMap = useMemo(
    () => new Map((dataset?.profiles ?? []).map((p) => [p.id, p])),
    [dataset?.profiles],
  );
  const roomMap = useMemo(
    () => new Map((dataset?.rooms ?? []).map((r) => [r.id, r])),
    [dataset?.rooms],
  );
  const classMap = useMemo(
    () => new Map((dataset?.classes ?? []).map((c) => [c.id, c])),
    [dataset?.classes],
  );

  const filteredLessons = useMemo(() => {
    if (!dataset) return [];
    const q = searchQuery.trim().toLowerCase();
    return dataset.lessons.filter((l) => {
      if (l.status === 'cancelled') return false;
      if (classFilter !== 'all' && l.class_id !== classFilter) return false;
      if (teacherFilter !== 'all' && l.teacher_id !== teacherFilter) return false;
      if (roomFilter !== 'all' && l.room_id !== roomFilter) return false;
      if (q) {
        const subjName = subjectMap.get(l.subject_id)?.name_ka.toLowerCase() ?? '';
        const t = teacherMap.get(l.teacher_id);
        const profName = t ? profileMap.get(t.profile_id)?.full_name.toLowerCase() ?? '' : '';
        const roomNum = roomMap.get(l.room_id)?.number.toLowerCase() ?? '';
        const clsName = classMap.get(l.class_id)?.name.toLowerCase() ?? '';
        if (
          !subjName.includes(q) &&
          !profName.includes(q) &&
          !roomNum.includes(q) &&
          !clsName.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [classFilter, classMap, dataset, profileMap, roomFilter, roomMap, searchQuery, subjectMap, teacherFilter, teacherMap]);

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
            ? 'bg-rose-500/20 border-rose-500 text-rose-950 dark:text-rose-100 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
            : hasWarning
              ? 'bg-amber-500/18 border-amber-400 text-amber-950 dark:text-amber-100'
              : isSub
                ? 'bg-orange-500/18 border-orange-400/55 text-orange-950 dark:bg-orange-500/22 dark:text-orange-100'
                : getSubjectBlockClass(lesson.subject_id)
        }`}
      >
        <div className="flex items-start justify-between gap-1.5">
          <div className="min-w-0">
            <div className="font-bold text-xs sm:text-sm leading-snug truncate">
              {subj?.name_ka}
            </div>
            <div className="text-[11px] opacity-85 truncate mt-0.5 tabular-nums">
              {cls?.name} · ოთ. {room?.number}
            </div>
            <div className="text-[11px] opacity-75 truncate">
              {prof?.full_name}
              {isSub ? ' (ჩანაცვლება)' : ''}
            </div>
          </div>

          <button
            type="button"
            onClick={() => openLessonModal(lesson)}
            aria-label={`გაკვეთილის გადატანა ან რედაქტირება: ${subj?.name_ka}`}
            className="p-1.5 rounded-lg opacity-75 group-hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/15 transition-opacity shrink-0 no-print cursor-pointer"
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
      {/* Search + Filter & Action Toolbar */}
      <div className="smart-card p-3.5 sm:p-5 space-y-3.5 sm:space-y-4 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none w-4 h-4 text-[#5B5175] dark:text-[#A89EC4] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="მოძებნე საგანი, მასწავლებელი, ოთახი..."
              aria-label="ცხრილში ძებნა"
              className="w-full min-h-[42px] pl-10 pr-3 rounded-xl school-input text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl smart-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>გაკვეთილის დამატება</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="filter-class" className="block text-xs text-[#5B5175] dark:text-[#A89EC4] mb-1">
              კლასი
            </label>
            <select
              id="filter-class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl school-input text-sm"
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
            <label htmlFor="filter-teacher" className="block text-xs text-[#5B5175] dark:text-[#A89EC4] mb-1">
              მასწავლებელი
            </label>
            <select
              id="filter-teacher"
              value={teacherFilter}
              onChange={(e) => setTeacherFilter(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl school-input text-sm"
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
            <label htmlFor="filter-room" className="block text-xs text-[#5B5175] dark:text-[#A89EC4] mb-1">
              ოთახი
            </label>
            <select
              id="filter-room"
              value={roomFilter}
              onChange={(e) => setRoomFilter(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl school-input text-sm"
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
      </div>

      {/* Conflict Alert Summary */}
      {allActiveConflicts.length > 0 && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/55 text-rose-900 dark:text-rose-100 flex items-start gap-3 shadow-[0_0_24px_rgba(244,63,94,0.18)]"
        >
          <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div className="text-sm">
            <div className="font-bold">
              ნაპოვნია {allActiveConflicts.length} კონფლიქტური გაკვეთილი მიმდინარე ხედში
            </div>
            <p className="mt-0.5 opacity-90">
              გადაიტანეთ წითლად მონიშნული გაკვეთილი თავისუფალ უჯრაში ან გამოიყენეთ გადატანის ღილაკი.
            </p>
          </div>
        </div>
      )}

      {/* Mobile Day-by-Day List (< md) */}
      <div className="md:hidden space-y-4">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#ECE8FA] dark:bg-[#130D25] border border-[#E1DAF2] dark:border-[#8B5CF6]/22">
          {DAYS_SHORT_KA.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setMobileDay(idx)}
              className={`min-h-[42px] flex-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mobileDay === idx
                  ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white shadow-sm'
                  : 'text-[#5B5175] dark:text-[#C4B5FD]'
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
                <div className="flex items-center justify-between text-xs text-[#5B5175] dark:text-[#A89EC4] mb-2 tabular-nums">
                  <span className="font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                    {ROMAN_PERIODS[pt.period - 1]} გაკვეთილი
                  </span>
                  <span>
                    {pt.start_time} - {pt.end_time}
                  </span>
                </div>
                {slotLessons.length > 0 ? (
                  <div className="space-y-2">{slotLessons.map(renderLessonCard)}</div>
                ) : (
                  <div className="text-xs text-[#5B5175]/70 dark:text-[#A89EC4]/60 py-2">
                    თავისუფალი საათი
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tablet & Desktop 5x7 Grid */}
      <div className="hidden md:block smart-card p-4 sm:p-5 overflow-x-auto">
        <div className="text-xs text-[#5B5175] dark:text-[#A89EC4] mb-3 flex items-center justify-between no-print">
          <span>
            გადაათრიეთ გაკვეთილი სხვა დღესა და საათზე, ან დააჭირეთ ღილაკს კლავიატურით გადასატანად.
          </span>
          <span className="font-mono tabular-nums">ნაჩვენებია: {filteredLessons.length} გაკვეთილი</span>
        </div>

        <table className="w-full min-w-[780px] border-separate border-spacing-2">
          <thead>
            <tr>
              <th className="w-24 text-left text-xs font-semibold text-[#5B5175] dark:text-[#A89EC4] px-2 py-2">
                საათი
              </th>
              {DAYS_KA.map((dayName) => (
                <th
                  key={dayName}
                  className="text-center text-sm font-bold text-[#140D2A] dark:text-[#F8F7FF] px-2 py-2"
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
                  <div className="font-bold text-sm text-[#140D2A] dark:text-[#F8F7FF] tabular-nums">
                    {ROMAN_PERIODS[pt.period - 1]}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-[#5B5175] dark:text-[#A89EC4]">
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
                      className={`align-top min-w-[140px] min-h-[84px] p-1.5 rounded-xl border transition-all ${
                        isDragOver
                          ? 'border-[#A855F7] bg-[#8B5CF6]/22 shadow-[inset_0_0_20px_rgba(168,85,247,0.28)]'
                          : 'border-[#E1DAF2] dark:border-[#8B5CF6]/16 bg-[#F5F3FC]/75 dark:bg-[#0E091E]/65'
                      }`}
                    >
                      {cellLessons.length > 0 ? (
                        <div className="space-y-1.5">{cellLessons.map(renderLessonCard)}</div>
                      ) : (
                        <div className="h-14 flex items-center justify-center text-[11px] text-[#5B5175]/55 dark:text-[#A89EC4]/45">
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

      {/* Edit Lesson Modal */}
      {editingLesson && (
        <div
          className="fixed inset-0 z-50 bg-black/72 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-lesson-title"
        >
          <div className="rounded-2xl bg-white dark:bg-[#130D25] border border-[#E1DAF2] dark:border-[#8B5CF6]/35 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="edit-lesson-title" className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF] flex items-center gap-2">
                <ArrowUpDown className="w-5 h-5 text-[#A855F7]" />
                <span>გაკვეთილის გადატანა / რედაქტირება</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingLesson(null)}
                className="p-2 rounded-lg hover:bg-[#8B5CF6]/15 cursor-pointer"
                aria-label="დახურვა"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="text-sm text-[#5B5175] dark:text-[#A89EC4]">
                {classMap.get(editingLesson.class_id)?.name} კლასი ·{' '}
                {subjectMap.get(editingLesson.subject_id)?.name_ka}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="move-day" className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">
                    დღე
                  </label>
                  <select
                    id="move-day"
                    value={moveDay}
                    onChange={(e) => setMoveDay(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                  >
                    {DAYS_KA.map((d, idx) => (
                      <option key={d} value={idx}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="move-period" className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">
                    გაკვეთილი
                  </label>
                  <select
                    id="move-period"
                    value={movePeriod}
                    onChange={(e) => setMovePeriod(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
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
                <label htmlFor="edit-teacher" className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">
                  მასწავლებელი
                </label>
                <select
                  id="edit-teacher"
                  value={editTeacherId}
                  onChange={(e) => setEditTeacherId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                >
                  {dataset.teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {profileMap.get(t.profile_id)?.full_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="edit-room" className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">
                  ოთახი
                </label>
                <select
                  id="edit-room"
                  value={editRoomId}
                  onChange={(e) => setEditRoomId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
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
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-400/45 text-rose-600 dark:text-rose-300 hover:bg-rose-500/15 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>წაშლა</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingLesson(null)}
                    className="min-h-[42px] px-4 py-2 rounded-xl smart-btn-secondary text-sm font-medium cursor-pointer"
                  >
                    გაუქმება
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] px-5 py-2 rounded-xl smart-btn-primary text-sm font-semibold cursor-pointer"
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
          className="fixed inset-0 z-50 bg-black/72 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-lesson-title"
        >
          <div className="rounded-2xl bg-white dark:bg-[#130D25] border border-[#E1DAF2] dark:border-[#8B5CF6]/35 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="add-lesson-title" className="text-lg font-bold text-[#140D2A] dark:text-[#F8F7FF]">
                ახალი გაკვეთილის დამატება
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg hover:bg-[#8B5CF6]/15 cursor-pointer"
                aria-label="დახურვა"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">კლასი</label>
                  <select
                    value={newClassId}
                    onChange={(e) => setNewClassId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                  >
                    {dataset.classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">საგანი</label>
                  <select
                    value={newSubjectId}
                    onChange={(e) => setNewSubjectId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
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
                  <label className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">მასწავლებელი</label>
                  <select
                    value={newTeacherId}
                    onChange={(e) => setNewTeacherId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                  >
                    {dataset.teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {profileMap.get(t.profile_id)?.full_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">ოთახი</label>
                  <select
                    value={newRoomId}
                    onChange={(e) => setNewRoomId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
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
                  <label className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">დღე</label>
                  <select
                    value={newDay}
                    onChange={(e) => setNewDay(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
                  >
                    {DAYS_KA.map((d, i) => (
                      <option key={d} value={i}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs mb-1 text-[#5B5175] dark:text-[#A89EC4]">საათი</label>
                  <select
                    value={newPeriod}
                    onChange={(e) => setNewPeriod(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl school-input text-sm"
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
                  className="min-h-[42px] px-4 py-2 rounded-xl smart-btn-secondary text-sm cursor-pointer"
                >
                  გაუქმება
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl smart-btn-primary text-sm font-semibold cursor-pointer"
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
