'use client';
// Şikayət sistemi: istifadəçi, elan və ya arena üçün moderasiyaya şikayət göndərir.
import { useState } from 'react';
import { Flag } from 'lucide-react';
import { Modal, Field } from '../ui';
import { useApp, useRun, useRequireAuth } from '../providers';
import { api } from '../lib/api';

const REASONS = ['Saxta və ya yanıltıcı məlumat', 'Təhqiramiz davranış', 'Spam / reklam', 'Oyuna gəlmədi', 'Fırıldaqçılıq şübhəsi'];

export default function ReportButton({ targetType, targetId, label = 'Şikayət et', className = 'btn btn-ghost btn-sm' }) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState(REASONS[0]);
  const [text, setText] = useState('');
  const [run, busy] = useRun();
  const need = useRequireAuth();
  const { user } = useApp();

  const submit = (e) => {
    e.preventDefault();
    run('rep', () => api('/reports', { method: 'POST', body: { targetType, targetId, reason: `${pick}${text ? ': ' + text : ''}` } }), {
      ok: 'Şikayətin moderasiyaya göndərildi. Təşəkkürlər!', refresh: false,
      onOk: () => { setOpen(false); setText(''); },
    });
  };

  return (
    <>
      <button type="button" className={className} onClick={() => need() && setOpen(true)} disabled={user && targetType === 'user' && user.id === targetId}>
        <Flag />{label}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Şikayət göndər" subtitle="Moderatorlarımız 24 saat ərzində araşdıracaq. Şikayətçinin adı gizli saxlanılır.">
        <form onSubmit={submit} className="stack" style={{ gap: 16 }}>
          <div className="stack" style={{ gap: 8 }}>
            {REASONS.map((r) => (
              <label key={r} className={`rep-opt ${pick === r ? 'on' : ''}`}>
                <input type="radio" name="reason" checked={pick === r} onChange={() => setPick(r)} />
                <span>{r}</span>
              </label>
            ))}
          </div>
          <Field label="Əlavə məlumat (istəyə görə)">
            <textarea className="textarea" rows={3} value={text} onChange={(e) => setText(e.target.value)} maxLength={400} placeholder="Nə baş verdi?" />
          </Field>
          <button className="btn btn-danger btn-block" disabled={busy === 'rep'}><Flag />Şikayəti göndər</button>
        </form>
      </Modal>
    </>
  );
}
