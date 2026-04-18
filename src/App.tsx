import { useState, useEffect, useCallback } from 'react';
import './App.css';

// Types
interface HistoryItem {
  id: string;
  value: number;
  timestamp: Date;
}

// Toast component
interface ToastProps {
  message: string;
  isVisible: boolean;
  type?: 'success' | 'error' | 'info';
}

const Toast = ({ message, isVisible, type = 'success' }: ToastProps) => {
  if (!isVisible) return null;
  
  const bgColors = {
    success: 'bg-[#22C55E]',
    error: 'bg-error',
    info: 'bg-primary-container'
  };
  
  return (
    <div className={`fixed bottom-8 right-8 z-[100] flex items-center gap-3 ${bgColors[type]} text-white px-6 py-4 rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.3)] animate-in fade-in slide-in-from-bottom-4 duration-300`}>
      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-white/20">
        <span className="material-symbols-outlined text-lg font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>
          {type === 'success' ? 'check' : type === 'error' ? 'error' : 'info'}
        </span>
      </div>
      <p className="font-bold text-sm tracking-tight">{message}</p>
    </div>
  );
};

// Reset Confirmation Modal
interface ResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const ResetModal = ({ isOpen, onClose, onConfirm }: ResetModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-surface/80 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-surface border border-outline-variant/15 shadow-2xl rounded-xl overflow-hidden p-6 space-y-6">
        <div className="flex items-center gap-3 text-error">
          <span className="material-symbols-outlined text-3xl">warning</span>
          <h3 className="text-xl font-bold">Sıfırlama Onayı</h3>
        </div>
        
        <p className="text-on-surface-variant">
          Sayacı sıfırlamak istediğinize emin misiniz? Bu işlem geçmişi de temizleyecektir.
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="w-full bg-error text-on-error font-bold text-base py-4 px-6 rounded-xl transition-all duration-200 active:scale-95 active:bg-error-container hover:bg-error/90 flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">delete</span>
            Evet, Sıfırla
          </button>
          <button
            onClick={onClose}
            className="w-full bg-transparent text-on-surface-variant font-medium text-base py-4 px-6 rounded-xl transition-colors duration-200 hover:bg-surface-container-high hover:text-on-surface active:bg-surface-container-highest"
          >
            İptal
          </button>
        </div>
      </div>
    </div>
  );
};

// History Panel
interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onClear: () => void;
}

const HistoryPanel = ({ isOpen, onClose, history, onClear }: HistoryPanelProps) => {
  if (!isOpen) return null;

  const formatTime = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} dk önce`;
    if (hours < 24) return `${hours} sa önce`;
    return `${days} gün önce`;
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-surface/80 backdrop-blur-sm z-[50]"
        onClick={onClose}
      />
      <aside className="fixed right-0 top-0 h-full w-full md:w-80 z-[60] bg-surface-container-low flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/20">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary">history</span>
            <h2 className="text-lg font-bold text-on-surface">Geçmiş</h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-20 h-20 rounded-full bg-surface-container-high flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-4xl text-outline">history</span>
              </div>
              <h3 className="text-lg font-bold text-on-surface mb-2">Henüz geçmiş yok</h3>
              <p className="text-sm text-on-surface-variant">
                Sayacı kullandıkça burada görünecek
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item, index) => (
                <div
                  key={item.id}
                  className="w-full p-4 bg-surface-container rounded-xl border border-transparent hover:border-primary/20 transition-all"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                      #{String(history.length - index).padStart(3, '0')}
                    </span>
                    <span className="text-xs text-on-surface-variant">{formatTime(item.timestamp)}</span>
                  </div>
                  <div className="font-mono text-lg text-on-surface">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {history.length > 0 && (
          <div className="p-6 border-t border-outline-variant/20">
            <button
              onClick={onClear}
              className="w-full py-3 bg-surface-container-high hover:bg-error/10 text-on-surface-variant hover:text-error rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined">delete_sweep</span>
              Geçmişi Temizle
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

function App() {
  const [count, setCount] = useState<number>(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [isDark, setIsDark] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    const savedCount = localStorage.getItem('sayac-count');
    const savedHistory = localStorage.getItem('sayac-history');
    
    if (savedCount) {
      setCount(parseInt(savedCount, 10));
    }
    
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        setHistory(parsed.map((h: HistoryItem) => ({
          ...h,
          timestamp: new Date(h.timestamp)
        })));
      } catch {
        setHistory([]);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('sayac-count', count.toString());
  }, [count]);

  useEffect(() => {
    localStorage.setItem('sayac-history', JSON.stringify(history));
  }, [history]);

  const showToastMessage = useCallback((message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  }, []);

  const addToHistory = useCallback((value: number) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      value,
      timestamp: new Date()
    };
    setHistory(prev => [newItem, ...prev].slice(0, 5));
  }, []);

  const increment = useCallback(() => {
    const newCount = count + 1;
    setCount(newCount);
    addToHistory(newCount);
  }, [count, addToHistory]);

  const decrement = useCallback(() => {
    const newCount = count - 1;
    setCount(newCount);
    addToHistory(newCount);
  }, [count, addToHistory]);

  const reset = useCallback(() => {
    setCount(0);
    setHistory([]);
    localStorage.removeItem('sayac-count');
    localStorage.removeItem('sayac-history');
    showToastMessage('Sayaç sıfırlandı');
  }, [showToastMessage]);

  const clearHistoryOnly = useCallback(() => {
    setHistory([]);
    showToastMessage('Geçmiş temizlendi');
  }, [showToastMessage]);

  return (
    <div className={`min-h-screen ${isDark ? 'bg-surface' : 'bg-surface-bright'} text-on-surface font-body`}>
      {/* Mobile Header */}
      <header className="md:hidden flex justify-between items-center px-6 py-4 w-full sticky top-0 z-50 bg-surface/80 backdrop-blur-xl">
        <h1 className="text-lg font-black tracking-tighter text-primary font-headline">Sayaç</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsDark(!isDark)}
            className="text-on-surface-variant hover:text-primary transition-colors"
            aria-label="Tema değiştir"
          >
            <span className="material-symbols-outlined">{isDark ? 'light_mode' : 'dark_mode'}</span>
          </button>
          <button
            onClick={() => setShowHistory(true)}
            className="text-on-surface-variant hover:text-primary transition-colors"
            aria-label="Geçmiş"
          >
            <span className="material-symbols-outlined">history</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden flex flex-col items-center justify-center p-6 pb-32 md:pb-6 min-h-screen">
        {/* Desktop Header */}
        <div className="hidden md:flex justify-between items-center w-full max-w-4xl mb-12">
          <h1 className="text-2xl font-black tracking-tighter text-primary font-headline">Sayaç</h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsDark(!isDark)}
              className="text-on-surface-variant hover:text-primary transition-colors"
              aria-label="Tema değiştir"
            >
              <span className="material-symbols-outlined">{isDark ? 'light_mode' : 'dark_mode'}</span>
            </button>
            <button
              onClick={() => setShowHistory(true)}
              className="text-on-surface-variant hover:text-primary transition-colors"
              aria-label="Geçmiş"
            >
              <span className="material-symbols-outlined">history</span>
            </button>
          </div>
        </div>

        {/* Counter Display */}
        <div className="flex-grow flex flex-col items-center justify-center w-full max-w-md">
          <div className="text-center mb-12">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-4 block">Mevcut Değer</span>
            <div className="font-mono text-8xl md:text-9xl font-bold text-primary tracking-tighter">
              {count}
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex flex-col items-center gap-6 w-full">
            <button
              onClick={increment}
              className="bg-primary text-on-primary rounded-xl px-16 py-8 font-headline font-bold text-2xl active:scale-95 active:bg-primary-container transition-all duration-200 shadow-[0_0_48px_rgba(255,178,183,0.15)] hover:shadow-[0_0_64px_rgba(255,178,183,0.25)]"
            >
              Arttır
            </button>

            <div className="flex items-center gap-4">
              <button
                onClick={decrement}
                className="bg-surface-container-high text-on-surface rounded-xl px-8 py-4 font-bold text-lg active:scale-95 active:bg-surface-container transition-all duration-200"
              >
                Azalt
              </button>
              <button
                onClick={() => setShowResetModal(true)}
                className="bg-surface-container-high text-error rounded-xl px-8 py-4 font-bold text-lg active:scale-95 active:bg-surface-container transition-all duration-200"
              >
                Sıfırla
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-8 py-4 bg-surface-container-low border-t border-outline-variant/20">
        <button
          onClick={increment}
          className="flex flex-col items-center gap-1 text-primary"
        >
          <span className="material-symbols-outlined text-2xl">add_circle</span>
          <span className="text-xs font-medium">Arttır</span>
        </button>
        <button
          onClick={() => setShowHistory(true)}
          className="flex flex-col items-center gap-1 text-on-surface-variant"
        >
          <span className="material-symbols-outlined text-2xl">leaderboard</span>
          <span className="text-xs font-medium">İstatistik</span>
        </button>
        <button
          onClick={() => setShowResetModal(true)}
          className="flex flex-col items-center gap-1 text-on-surface-variant"
        >
          <span className="material-symbols-outlined text-2xl">refresh</span>
          <span className="text-xs font-medium">Sıfırla</span>
        </button>
      </nav>

      {/* Toast */}
      <Toast message={toastMessage} isVisible={showToast} />

      {/* Reset Modal */}
      <ResetModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirm={reset}
      />

      {/* History Panel */}
      <HistoryPanel
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        onClear={clearHistoryOnly}
      />
    </div>
  );
}

export default App
