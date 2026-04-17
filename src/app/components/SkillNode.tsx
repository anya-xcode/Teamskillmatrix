'use client';

import React, { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

const categoryIcons: Record<string, string> = {
  Frontend: '🎨',
  Backend: '⚙️',
  DevOps: '🚀',
  Design: '✏️',
  Data: '📊',
  Mobile: '📱',
  default: '💡',
};

interface SkillNodeData {
  label: string;
  category: string;
  isSelected: boolean;
  isDimmed: boolean;
  [key: string]: unknown;
}

function SkillNodeComponent({ data }: NodeProps) {
  const { label, category, isSelected, isDimmed } = data as unknown as SkillNodeData;
  const icon = categoryIcons[category as string] || categoryIcons.default;

  return (
    <>
      <Handle type="target" position={Position.Left} style={{ background: '#22d3ee', border: '2px solid #083344', width: 10, height: 10, left: -5 }} />
      <Handle type="source" position={Position.Left} style={{ background: '#22d3ee', border: '2px solid #083344', width: 10, height: 10, left: -5 }} />
      <div
        className={`graph-node skill-node ${isSelected ? 'selected' : ''} ${isDimmed ? 'dimmed' : ''}`}
        style={{ transition: 'opacity 0.3s ease, transform 0.2s ease, box-shadow 0.2s ease' }}
      >
        <div className="node-content">
          <div className="node-avatar">{icon}</div>
          <div className="node-info">
            <div className="node-name">{label as string}</div>
            {category && <div className="node-category-badge">{category as string}</div>}
          </div>
        </div>
      </div>
    </>
  );
}

export const SkillNode = memo(SkillNodeComponent);
