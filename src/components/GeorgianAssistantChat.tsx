import React, { useState } from 'react';
import { CheckCircle2, MessageSquareText, Send } from 'lucide-react';
import { DAYS_KA, ROMAN_PERIODS } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { buildApiUrl, getAuthHeaders } from '../services/apiClient';
import { parseGeorgianCommand, ParsedGeorgianCommand } from '../engine/georgianCommandParser';
import { GlossyIconBadge } from './DesignPrimitives';

interface ChatEntry {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  pendingAction?: ParsedGeorgianCommand;
  executed?: boolean;
}

interface GeorgianAssistantChatProps {
  onGoToSubstitutions?: () => void;
}

export const GeorgianAssistantChat: React.FC<GeorgianAssistantChatProps> = ({
  onGoToSubstitutions,
}) => {
  const { dataset, registerAbsenceAndPropose } = useApp();
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: 'init_1',
      sender: 'assistant',
      text: 'გამარჯობა! მომწერეთ გაცდენის ან ჩანაცვლების მოთხოვნა ბუნებრივ ქართულ ენაზე, მაგალითად: „გიორგი ოთხშაბათს II-III გაკვეთილებზე ვერ იქნება, იპოვე ჩანაცვლება“.',
    },
  ]);

  if (!dataset) return null;

  const handleSend = async (promptText?: string) => {
    const query = (promptText ?? input).trim();
    if (!query || busy) return;

    setInput('');
    const userMsg: ChatEntry = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    setBusy(true);

    // First try deterministic Georgian command parser; optionally enrich with server Gemini parser if available
    let parsed = parseGeorgianCommand(query, dataset.teachers, dataset.profiles);

    try {
      const teacherNames = dataset.teachers.map((t) => {
        const p = dataset.profiles.find((pr) => pr.id === t.profile_id);
        return p?.full_name ?? '';
      });
      const res = await fetch(buildApiUrl('/api/ai/parse-command'), {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ message: query, teacherNames }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ai_used?: boolean;
          parsed?: {
            intent?: string;
            teacher_full_name?: string;
            day?: number;
            periods?: number[];
            reply_ka?: string;
          } | null;
        };
        if (data.ai_used && data.parsed && data.parsed.intent === 'register_absence') {
          const matchedProf = dataset.profiles.find(
            (p) =>
              p.role === 'teacher' &&
              p.full_name === data.parsed?.teacher_full_name,
          );
          const matchedTeacher = dataset.teachers.find(
            (t) => t.profile_id === matchedProf?.id,
          );
          if (
            matchedTeacher &&
            typeof data.parsed.day === 'number' &&
            data.parsed.day >= 0 &&
            data.parsed.day <= 4 &&
            Array.isArray(data.parsed.periods) &&
            data.parsed.periods.length > 0
          ) {
            parsed = {
              intent: 'register_absence',
              teacher_id: matchedTeacher.id,
              teacher_name: matchedProf?.full_name,
              day: data.parsed.day,
              day_name_ka: DAYS_KA[data.parsed.day],
              periods: data.parsed.periods,
              confidence: 0.96,
              message_ka: data.parsed.reply_ka || parsed.message_ka,
            };
          }
        }
      }
    } catch {
      // Deterministic parser remains active
    } finally {
      setBusy(false);
    }

    const assistantMsg: ChatEntry = {
      id: `a_${Date.now()}`,
      sender: 'assistant',
      text: parsed.message_ka,
      pendingAction: parsed.intent === 'register_absence' ? parsed : undefined,
      executed: false,
    };
    setMessages((prev) => [...prev, assistantMsg]);
  };

  const handleConfirmAction = async (entryId: string, action: ParsedGeorgianCommand) => {
    if (!action.teacher_id || action.day === undefined) return;
    setBusy(true);
    try {
      const { proposals } = await registerAbsenceAndPropose({
        teacher_id: action.teacher_id,
        date: new Date().toISOString().slice(0, 10),
        day: action.day,
        periods: action.periods,
        reason: 'სწრაფი ბრძანებით დაფიქსირებული გაცდენა',
        autoApproveAbsence: true,
      });

      const topProposal = proposals[0];
      let resultText =
        proposals.length > 0
          ? `მზადაა ${proposals.length} ვარიანტი! საუკეთესო კანდიდატი: ${topProposal.explanation_ka} (ქულა: ${topProposal.score}/100). ცხრილი განახლდება „ჩანაცვლებების“ გვერდზე დამტკიცების შემდეგ.`
          : 'გაცდენა დარეგისტრირდა, თუმცა მითითებულ საათებზე პედაგოგს გაკვეთილი არ ჰქონდა.';

      setMessages((prev) => [
        ...prev.map((m) => (m.id === entryId ? { ...m, executed: true } : m)),
        {
          id: `res_${Date.now()}`,
          sender: 'assistant',
          text: resultText,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const samplePrompt = 'გიორგი ოთხშაბათს II-III გაკვეთილებზე ვერ იქნება, იპოვე ჩანაცვლება';

  return (
    <div className="smart-card p-5 flex flex-col h-full">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <GlossyIconBadge color="blue" size="sm">
            <MessageSquareText className="w-4 h-4" />
          </GlossyIconBadge>
          <div>
            <h3 className="text-base font-bold text-[#141126] dark:text-[#F8F7FF]">
              სწრაფი ბრძანებების ასისტენტი
            </h3>
            <p className="text-xs text-[#5B5370] dark:text-[#A9A3BD]">
              ადმინისტრატორი ცხრილს ჩვეულებრივი ენით მართავს
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-3 max-h-72 overflow-y-auto pr-1 mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl p-3.5 text-sm ${
                msg.sender === 'user'
                  ? 'smart-btn-primary text-white'
                  : 'bg-[#F5F3FC] dark:bg-[#0E091E]/85 border border-[#E1DAF2] dark:border-[#8B5CF6]/24 text-[#140D2A] dark:text-[#EDE9FE]'
              }`}
            >
              <p className="leading-relaxed">{msg.text}</p>

              {msg.pendingAction && !msg.executed && (
                <div className="mt-3 pt-3 border-t border-[#E1DAF2] dark:border-[#8B5CF6]/20 space-y-2">
                  <div className="text-xs text-[#5B5175] dark:text-[#A89EC4] space-y-0.5 tabular-nums">
                    <div>
                      პედაგოგი: <strong>{msg.pendingAction.teacher_name}</strong>
                    </div>
                    <div>
                      დღე: <strong>{msg.pendingAction.day_name_ka}</strong> · გაკვეთილები:{' '}
                      <strong>
                        {msg.pendingAction.periods
                          .map((p) => ROMAN_PERIODS[p - 1])
                          .join(', ')}
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleConfirmAction(msg.id, msg.pendingAction!)}
                    className="min-h-[40px] px-4 py-2 rounded-xl smart-btn-primary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>დადასტურება და ჩანაცვლების ძებნა</span>
                  </button>
                </div>
              )}

              {msg.executed && onGoToSubstitutions && (
                <button
                  type="button"
                  onClick={onGoToSubstitutions}
                  className="mt-2 text-xs font-semibold text-[#7C3AED] dark:text-[#C4B5FD] underline cursor-pointer"
                >
                  გადასვლა დამტკიცების გვერდზე →
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Example Prompt */}
      <button
        type="button"
        onClick={() => handleSend(samplePrompt)}
        className="mb-3 text-left text-xs px-3.5 py-2.5 rounded-xl border border-[#E1DAF2] dark:border-[#8B5CF6]/24 bg-[#F5F3FC]/60 dark:bg-[#0E091E]/60 text-[#7C3AED] dark:text-[#C4B5FD] hover:bg-[#8B5CF6]/14 transition-colors cursor-pointer truncate"
      >
        მაგალითი: „{samplePrompt}“
      </button>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend();
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="დაწერეთ ბრძანება ქართულად..."
          aria-label="ბრძანება ასისტენტისთვის"
          className="flex-1 min-h-[44px] px-4 py-2 rounded-xl school-input text-sm"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="გაგზავნა"
          className="min-h-[44px] min-w-[44px] px-4 rounded-xl smart-btn-primary font-semibold disabled:opacity-50 inline-flex items-center justify-center cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
