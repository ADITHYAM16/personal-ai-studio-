import { useState } from 'react';
import toast from 'react-hot-toast';
import { errMsg } from '../services/api.js';

export default function useExport() {
  const [busy, setBusy] = useState('');
  const run = async (label, fn) => {
    setBusy(label);
    try { await fn(); toast.success(`${label} downloaded`); }
    catch (e) { toast.error(`${label} export failed. ${errMsg(e)}`, { duration: 6000 }); }
    finally { setBusy(''); }
  };
  return { busy, run };
}
