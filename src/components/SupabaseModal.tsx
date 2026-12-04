import { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import {
  checkSupabaseSchema,
  SUPABASE_SETUP_SQL,
  type SupabaseSyncStatus,
} from '../lib/supabase';

interface SupabaseModalProps {
  open: boolean;
  onClose: () => void;
}

export function SupabaseModal({ open, onClose }: SupabaseModalProps) {
  const [status, setStatus] = useState<SupabaseSyncStatus | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    checkSupabaseSchema().then(setStatus);
  }, [open]);

  if (!open) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(SUPABASE_SETUP_SQL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#091612]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="supabase-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-[#19382E] border border-[#E9E5D9]/20 p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#C5A46D]">Organizer Configuration</p>
            <h2
              id="supabase-modal-title"
              className="font-display text-2xl font-semibold text-[#E9E5D9] mt-1"
            >
              Supabase Cloud Sync
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-[#A7B89B] hover:text-[#E9E5D9]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 rounded-lg bg-[#10251F] border border-[#E9E5D9]/12 text-xs space-y-1">
          <p className="text-[#E9E5D9] font-medium">
            {status ? status.message : 'Checking Supabase project connection...'}
          </p>
          <p className="font-mono text-[#A7B89B] truncate">
            {status?.projectUrl}
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#E9E5D9]">
              Optional Cloud Mirror Schema (SQL Editor)
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C5A46D] hover:underline"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy SQL'}</span>
            </button>
          </div>
          <pre className="p-3.5 rounded-lg bg-[#10251F] border border-[#E9E5D9]/12 text-[11px] font-mono text-[#A7B89B] overflow-x-auto max-h-56">
            {SUPABASE_SETUP_SQL}
          </pre>
        </div>
      </div>
    </div>
  );
}
