'use client';

import React from 'react';
import { Person, Skill, Connection, Proficiency } from '../types';

interface DetailPanelProps {
  selectedId: string;
  selectedType: 'person' | 'skill';
  people: Person[];
  skills: Skill[];
  connections: Connection[];
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onRemoveConnection: (personId: string, skillId: string) => void;
}

const proficiencyOrder: Proficiency[] = ['expert', 'familiar', 'learning'];

export default function DetailPanel({
  selectedId,
  selectedType,
  people,
  skills,
  connections,
  onClose,
  onEdit,
  onDelete,
  onRemoveConnection,
}: DetailPanelProps) {
  if (selectedType === 'person') {
    const person = people.find((p) => p.id === selectedId);
    if (!person) return null;

    const personConnections = connections
      .filter((c) => c.personId === selectedId)
      .sort((a, b) => proficiencyOrder.indexOf(a.proficiency) - proficiencyOrder.indexOf(b.proficiency));

    const initials = person.name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    return (
      <div className="detail-panel">
        <div className="detail-header">
          <div className="detail-header-left">
            <div className="detail-avatar person">{initials}</div>
            <div>
              <div className="detail-title">{person.name}</div>
              <div className="detail-subtitle">{person.role || 'Team Member'}</div>
            </div>
          </div>
          <button className="detail-close" onClick={onClose} aria-label="Close detail panel">×</button>
        </div>
        <div className="detail-body">
          <div className="detail-section-title">
            Skills ({personConnections.length})
          </div>
          {personConnections.length === 0 && (
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No skills assigned yet.</p>
          )}
          {personConnections.map((conn) => {
            const skill = skills.find((s) => s.id === conn.skillId);
            if (!skill) return null;
            return (
              <div key={conn.skillId} className="detail-skill-item">
                <div className="detail-skill-info">
                  <div
                    className="detail-skill-dot"
                    style={{
                      background:
                        conn.proficiency === 'expert'
                          ? 'var(--proficiency-expert)'
                          : conn.proficiency === 'familiar'
                          ? 'var(--proficiency-familiar)'
                          : 'var(--proficiency-learning)',
                    }}
                  />
                  <span className="detail-skill-name">{skill.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className={`proficiency-badge ${conn.proficiency}`}>{conn.proficiency}</span>
                  <button
                    className="detail-remove-btn"
                    onClick={() => onRemoveConnection(conn.personId, conn.skillId)}
                    title="Remove this skill"
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="detail-actions">
          <button className="detail-action-btn edit" onClick={onEdit}>✏️ Edit</button>
          <button className="detail-action-btn delete" onClick={onDelete}>🗑️ Delete</button>
        </div>
      </div>
    );
  }

  // Skill type
  const skill = skills.find((s) => s.id === selectedId);
  if (!skill) return null;

  const skillConnections = connections
    .filter((c) => c.skillId === selectedId)
    .sort((a, b) => proficiencyOrder.indexOf(a.proficiency) - proficiencyOrder.indexOf(b.proficiency));

  const categoryIcons: Record<string, string> = {
    Frontend: '🎨',
    Backend: '⚙️',
    DevOps: '🚀',
    Design: '✏️',
  };
  const icon = categoryIcons[skill.category] || '💡';

  return (
    <div className="detail-panel">
      <div className="detail-header">
        <div className="detail-header-left">
          <div className="detail-avatar skill">{icon}</div>
          <div>
            <div className="detail-title">{skill.name}</div>
            <div className="detail-subtitle">{skill.category || 'Uncategorized'}</div>
          </div>
        </div>
        <button className="detail-close" onClick={onClose} aria-label="Close detail panel">×</button>
      </div>
      <div className="detail-body">
        <div className="detail-section-title">
          Team Members ({skillConnections.length})
        </div>
        {skillConnections.length === 0 && (
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No one has this skill yet.</p>
        )}
        {skillConnections.map((conn) => {
          const person = people.find((p) => p.id === conn.personId);
          if (!person) return null;
          return (
            <div key={conn.personId} className="detail-skill-item">
              <div className="detail-skill-info">
                <div
                  className="detail-skill-dot"
                  style={{
                    background:
                      conn.proficiency === 'expert'
                        ? 'var(--proficiency-expert)'
                        : conn.proficiency === 'familiar'
                        ? 'var(--proficiency-familiar)'
                        : 'var(--proficiency-learning)',
                  }}
                />
                <span className="detail-skill-name">{person.name}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className={`proficiency-badge ${conn.proficiency}`}>{conn.proficiency}</span>
                <button
                  className="detail-remove-btn"
                  onClick={() => onRemoveConnection(conn.personId, conn.skillId)}
                  title="Remove this connection"
                >
                  ×
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <div className="detail-actions">
        <button className="detail-action-btn edit" onClick={onEdit}>✏️ Edit</button>
        <button className="detail-action-btn delete" onClick={onDelete}>🗑️ Delete</button>
      </div>
    </div>
  );
}
