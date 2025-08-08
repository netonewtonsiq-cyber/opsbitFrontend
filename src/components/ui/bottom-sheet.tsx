import { X } from 'lucide-react';
import React from 'react';

interface BottomSheetProps {
  hideFooter?: boolean;
  hideHeader?: boolean;
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function BottomSheet({ hideFooter, hideHeader, isOpen, onClose, title, children }: BottomSheetProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/60 bg-opacity-50 z-40 flex-1 m-0" onClick={onClose} />

      {/* Bottom Sheet Container with max width for desktop */}
      <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center">
        <div className="w-full max-w-md bg-card text-card-foreground border border-border rounded-t-[1rem] max-h-[90vh] flex flex-col animate-slide-up shadow-2xl">
          {/* Header */}
          {!hideHeader && (
            <div className="flex items-center justify-between p-6 border-b border-border bg-card rounded-t-[1rem]">
              <h2 className="text-xl font-semibold">{title}</h2>
              <button onClick={onClose} className="p-2 rounded-[0.5rem] hover:bg-muted/20 transition-colors">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">{children}</div>

          {/* Footer */}
          {!hideFooter && (
            <div className="p-6 border-t border-border">
              <button
                onClick={onClose}
                className="w-full bg-primary text-primary-foreground py-3 px-4 rounded-[0.5rem] font-semibold hover:bg-[#00e685] transition-colors"
              >
                Fechar
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
