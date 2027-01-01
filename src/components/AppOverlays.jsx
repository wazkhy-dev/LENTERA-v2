import React, { useState } from 'react';
import { useLentera } from '../context/LenteraContext.jsx';

const box = { position: 'fixed', inset: 0, zIndex: 10000, display: 'grid', placeItems: 'center', background: 'rgba(23,18,14,0.55)', padding: 20 };
const card = { width: '100%', maxWidth: 360, background: '#fff', borderRadius: 20, padding: 22, display: 'flex', flexDirection: 'column', gap: 12 };

export function AppOverlays() {
  const { recovering, changePassword, dataError } = useLentera();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const save = async (e) => {
    e.preventDefault();
    try {
      await changePassword(password);
      setPassword('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      {dataError && (
        <div role="alert" style={{ position: 'fixed', top: 12, left: 12, right: 12, zIndex: 9999, background: '#FDECEC', color: '#B42318', borderRadius: 12, padding: '10px 14px', fontSize: 13, fontWeight: 700, textAlign: 'center' }}>
          {dataError}
        </div>
      )}
      {recovering && (
        <div style={box}>
          <form style={card} onSubmit={save} aria-label="Buat password baru">
            <strong>Buat password baru</strong>
            <input type="password" autoComplete="new-password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" style={{ height: 42, borderRadius: 12, border: '1px solid #ecd9cc', padding: '0 12px' }} />
            {error && <span style={{ color: '#B42318', fontSize: 12 }}>{error}</span>}
            <button type="submit" style={{ height: 42, borderRadius: 99, border: 0, background: '#EE5E14', color: '#fff', fontWeight: 800 }}>Simpan password</button>
          </form>
        </div>
      )}
    </>
  );
}
