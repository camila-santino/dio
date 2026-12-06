import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Download, MessageSquarePlus, Send, X } from 'lucide-react';
import type { FeedbackItem } from '../types/ir';
import { carimbarDataHoraAtual } from '../utils/validators';

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  feedbacks: FeedbackItem[];
  onSubmitFeedback: (item: FeedbackItem) => Promise<void>;
  isSheetsConnected: boolean;
  onAnnounce: (msg: string, assertive?: boolean) => void;
}

const CATEGORIAS: FeedbackItem['categoria'][] = [
  'Acessibilidade e visual',
  'Facilidade de uso',
  'Sugestão de melhoria',
  'Relatar problema',
];

const NOTAS: Array<{ valor: 1 | 2 | 3 | 4 | 5; label: string }> = [
  { valor: 1, label: '1 — Muito difícil' },
  { valor: 2, label: '2 — Difícil' },
  { valor: 3, label: '3 — Regular' },
  { valor: 4, label: '4 — Bom' },
  { valor: 5, label: '5 — Excelente' },
];

export function FeedbackModal({
  open,
  onClose,
  feedbacks,
  onSubmitFeedback,
  isSheetsConnected,
  onAnnounce,
}: FeedbackModalProps) {
  const [categoria, setCategoria] = useState<FeedbackItem['categoria']>('Acessibilidade e visual');
  const [avaliacao, setAvaliacao] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState('');
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErro('');
    setSucesso('');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mensagem.trim().length < 5) {
      setErro('Escreva uma mensagem com pelo menos 5 caracteres para enviar seu feedback.');
      onAnnounce('Escreva uma mensagem com pelo menos 5 caracteres.', true);
      return;
    }

    setErro('');
    setEnviando(true);
    try {
      const novo: FeedbackItem = {
        id: `fb-${Date.now()}`,
        dataEnvio: carimbarDataHoraAtual(),
        categoria,
        avaliacao,
        mensagem: mensagem.trim(),
        sincronizadoSheets: isSheetsConnected,
      };
      await onSubmitFeedback(novo);
      setMensagem('');
      setSucesso(
        isSheetsConnected
          ? 'Feedback registrado com sucesso e enviado também para a aba "Feedback" da sua planilha Google Sheets!'
          : 'Feedback registrado! Você também pode copiá-lo ou baixá-lo abaixo para compartilhar com quem criou a ferramenta.'
      );
      onAnnounce('Feedback enviado com sucesso. Obrigado por contribuir!', false);
    } catch {
      setErro('Não foi possível salvar no Google Sheets agora, mas seu feedback foi mantido localmente.');
    } finally {
      setEnviando(false);
    }
  };

  const gerarTextoFeedbacks = () =>
    feedbacks
      .map(
        (f) =>
          `[${f.dataEnvio}] Categoria: ${f.categoria} | Nota: ${f.avaliacao}/5\nMensagem: ${f.mensagem}`
      )
      .join('\n\n---\n\n');

  const handleCopiar = async () => {
    if (feedbacks.length === 0) return;
    try {
      await navigator.clipboard.writeText(gerarTextoFeedbacks());
      setCopiado(true);
      onAnnounce('Feedbacks copiados para a área de transferência.', false);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      onAnnounce('Não foi possível copiar automaticamente.', true);
    }
  };

  const handleBaixar = () => {
    if (feedbacks.length === 0) return;
    const blob = new Blob([gerarTextoFeedbacks()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'feedback-simulador-ir.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAnnounce('Arquivo de feedback baixado.', false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div
        className="w-full max-w-xl rounded-xl border p-6 my-8 shadow-xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        <div
          className="flex items-start justify-between gap-4 border-b pb-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-start gap-2.5">
            <MessageSquarePlus
              className="h-5 w-5 shrink-0 mt-1"
              style={{ color: 'var(--accent-primary)' }}
              aria-hidden="true"
            />
            <div>
              <h2 id="feedback-modal-title" className="text-lg font-bold">
                Enviar Feedback ou Sugestão
              </h2>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Sua opinião ajuda a tornar o Simulador de IR ainda mais acessível e útil. Não é necessário informar nome ou CPF.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de feedback"
            className="rounded-lg p-1.5"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fb-categoria" className="block text-sm font-semibold mb-1">
                Assunto do feedback
              </label>
              <select
                id="fb-categoria"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as FeedbackItem['categoria'])}
                className="w-full min-h-[42px] rounded-lg border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="fb-nota" className="block text-sm font-semibold mb-1">
                Como avalia sua experiência?
              </label>
              <select
                id="fb-nota"
                value={avaliacao}
                onChange={(e) => setAvaliacao(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                className="w-full min-h-[42px] rounded-lg border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                {NOTAS.map((n) => (
                  <option key={n.valor} value={n.valor}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="fb-mensagem" className="block text-sm font-semibold mb-1">
              Sua mensagem, elogio ou sugestão de melhoria *
            </label>
            <textarea
              id="fb-mensagem"
              rows={4}
              value={mensagem}
              onChange={(e) => {
                setMensagem(e.target.value);
                if (erro) setErro('');
              }}
              placeholder="Conte o que achou claro, o que pode melhorar na acessibilidade ou que recurso gostaria de ver..."
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: erro ? 'var(--status-error-border)' : 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {erro && (
            <div
              role="alert"
              className="rounded-lg border p-3 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--status-error-bg)',
                borderColor: 'var(--status-error-border)',
                color: 'var(--status-error-text)',
              }}
            >
              {erro}
            </div>
          )}

          {sucesso && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border p-3 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--status-success-bg)',
                borderColor: 'var(--status-success-border)',
                color: 'var(--status-success-text)',
              }}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{sucesso}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-lg border px-4 py-2 text-sm font-semibold"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              Fechar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-text)',
              }}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {enviando ? 'Enviando...' : 'Registrar feedback'}
            </button>
          </div>
        </form>

        {feedbacks.length > 0 && (
          <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold">
                Feedbacks registrados nesta sessão ({feedbacks.length})
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopiar}
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                >
                  {copiado ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copiado ? 'Copiado' : 'Copiar'}
                </button>
                <button
                  type="button"
                  onClick={handleBaixar}
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Baixar .txt
                </button>
              </div>
            </div>
            <ul className="mt-2.5 max-h-36 overflow-y-auto space-y-2 text-xs">
              {feedbacks.map((fb) => (
                <li
                  key={fb.id}
                  className="rounded-lg border p-2.5"
                  style={{
                    backgroundColor: 'var(--bg-muted)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="font-semibold">
                    {fb.categoria} · Nota {fb.avaliacao}/5 · <span className="font-mono-num">{fb.dataEnvio}</span>
                  </div>
                  <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {fb.mensagem}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
