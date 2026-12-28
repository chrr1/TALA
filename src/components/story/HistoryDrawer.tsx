import {
  ChatConsequence,
  ChatSceneOpening,
  ChatUserReply,
} from '@/components/story/ChatMessages';
import { formatChatTimestamp } from '@/lib/chatTimeline';
import { getSceneMessages, type AnsweredTurn } from '@/lib/storyChat';

interface HistoryDrawerProps {
  caseId: string;
  turns: AnsweredTurn[];
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Laci riwayat percakapan (seperti tombol Log pada visual novel)
 * agar siswa tetap bisa membaca ulang adegan dan pilihan sebelumnya kapan saja.
 */
export function HistoryDrawer({ caseId, turns, isOpen, onClose }: HistoryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Riwayat cerita"
      className="fixed inset-0 z-50 flex justify-end bg-ink/45 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="animate-chat-right flex h-full w-full max-w-xl flex-col border-l-2 border-ink bg-surface shadow-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-ink bg-peach/35 px-4 py-3 sm:px-5">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-primary uppercase">
              Riwayat Perjalanan
            </p>
            <h2 className="text-base font-extrabold text-ink">
              {turns.length} adegan yang sudah dilewati
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border-2 border-ink bg-surface px-3 py-1.5 text-xs font-extrabold text-ink shadow-soft transition hover:-translate-y-0.5 hover:bg-peach active:translate-y-0"
          >
            Tutup ✕
          </button>
        </div>

        <div className="bg-chat-dots min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5">
          {turns.length === 0 ? (
            <p className="rounded-card border-2 border-dashed border-ink/30 bg-surface p-5 text-center text-sm font-semibold text-ink-soft">
              Belum ada riwayat pilihan. Kamu masih di adegan pertama!
            </p>
          ) : (
            <ol className="space-y-6">
              {turns.map((turn, index) => {
                const turnMessages = getSceneMessages(turn.scene);
                return (
                  <li key={turn.answer.id} className="space-y-3.5">
                    <ChatSceneOpening
                      caseId={caseId}
                      scene={turn.scene}
                      sceneNumber={index + 1}
                    />
                    {turn.choice ? (
                      <ChatUserReply
                        text={turn.choice.text}
                        timestamp={formatChatTimestamp(index + 1, turnMessages.length)}
                        deliveryState="read"
                      />
                    ) : null}
                    {turn.choice?.consequence ? (
                      <ChatConsequence consequence={turn.choice.consequence} />
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
