import { useEffect } from 'react';
import type { HistorySession } from '../App';

interface Props {
  history: HistorySession[];
  onSelect: (id: string) => void;
  onLoad: () => void;
  activeId?: string;
}

export function HistorySidebar({ history, onSelect, onLoad, activeId }: Props) {
  useEffect(() => {
    onLoad();
  }, [onLoad]);

  function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  return (
    <aside className="history-sidebar">
      <h3>📋 History</h3>
      <div className="history-list">
        {history.length === 0 ? (
          <div className="history-empty">
            No generations yet. Paste a Jira requirement and generate!
          </div>
        ) : (
          history.map(session => (
            <div
              key={session.id}
              className={`history-item ${activeId === session.id ? 'active' : ''}`}
              onClick={() => onSelect(session.id)}
            >
              <div className="history-item-title">{session.requirement}</div>
              <div className="history-item-meta">
                <span>{session.provider}</span>
                <span>{session.testCaseCount} TCs</span>
              </div>
              <div className="history-item-meta">
                <span>{formatDate(session.createdAt)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
