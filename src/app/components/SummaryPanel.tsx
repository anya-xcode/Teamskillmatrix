'use client';

import React from 'react';
import { Person, Skill, Connection } from '../types';

interface SummaryPanelProps {
  people: Person[];
  skills: Skill[];
  connections: Connection[];
}

export default function SummaryPanel({ people, skills, connections }: SummaryPanelProps) {
  // Most common skills (by number of people)
  const skillPopularity = skills
    .map((skill) => ({
      skill,
      count: connections.filter((c) => c.skillId === skill.id).length,
    }))
    .sort((a, b) => b.count - a.count);

  // Skill gaps: skills with only 1 person
  const skillGaps = skillPopularity.filter((s) => s.count === 1);

  // Unassigned skills
  const unassigned = skillPopularity.filter((s) => s.count === 0);

  // Proficiency breakdown
  const expertCount = connections.filter((c) => c.proficiency === 'expert').length;
  const familiarCount = connections.filter((c) => c.proficiency === 'familiar').length;
  const learningCount = connections.filter((c) => c.proficiency === 'learning').length;

  return (
    <div className="sidebar-summary">
      {/* Overview Stats */}
      {/* Overview Stats */}
      <div className="summary-section">
        <div className="summary-title">📈 Metrics Overview</div>
        <div className="summary-stat">
          <span className="summary-stat-label">Team Size</span>
          <span className="summary-stat-value">{people.length}</span>
        </div>
        <div className="summary-stat">
          <span className="summary-stat-label">Total Skills</span>
          <span className="summary-stat-value">{skills.length}</span>
        </div>
        <div className="summary-stat">
          <span className="summary-stat-label">Network Nodes</span>
          <span className="summary-stat-value">{people.length + skills.length}</span>
        </div>
      </div>

      {/* Proficiency Breakdown */}
      <div className="summary-section">
        <div className="summary-title">📊 Proficiency Split</div>
        <div className="summary-stat">
          <span className="summary-stat-label">🟢 Expert</span>
          <span className="summary-stat-value" style={{ color: 'var(--proficiency-expert)' }}>
            {expertCount}
          </span>
        </div>
        <div className="summary-stat">
          <span className="summary-stat-label">🔵 Familiar</span>
          <span className="summary-stat-value" style={{ color: 'var(--proficiency-familiar)' }}>
            {familiarCount}
          </span>
        </div>
        <div className="summary-stat">
          <span className="summary-stat-label">🟡 Learning</span>
          <span className="summary-stat-value" style={{ color: 'var(--proficiency-learning)' }}>
            {learningCount}
          </span>
        </div>
      </div>

      {/* Most Common Skills */}
      <div className="summary-section">
        <div className="summary-title">🔥 Trending Skills</div>
        {skillPopularity.slice(0, 5).map(({ skill, count }) => (
          <div key={skill.id} className="summary-skill-item">
            <span className="summary-skill-name">{skill.name}</span>
            <span className="summary-skill-count">{count} {count === 1 ? 'practitioner' : 'practitioners'}</span>
          </div>
        ))}
      </div>

      {/* Skill Gaps */}
      {skillGaps.length > 0 && (
        <div className="summary-section">
          <div className="summary-title">⚠️ Knowledge Gaps</div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12, paddingLeft: 2 }}>
            Skills with only one practitioner
          </p>
          {skillGaps.map(({ skill }) => (
            <div key={skill.id} className="summary-skill-item">
              <span className="summary-skill-name">{skill.name}</span>
              <span className="skill-gap-badge">Gap</span>
            </div>
          ))}
        </div>
      )}

      {/* Unassigned Skills */}
      {unassigned.length > 0 && (
        <div className="summary-section">
          <div className="summary-title">🔴 Unassigned Skills</div>
          {unassigned.map(({ skill }) => (
            <div key={skill.id} className="summary-skill-item">
              <span className="summary-skill-name">{skill.name}</span>
              <span className="skill-gap-badge" style={{ background: 'rgba(251,191,36,0.1)', borderColor: 'rgba(251,191,36,0.2)', color: 'var(--accent-amber)' }}>
                No one
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
