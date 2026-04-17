'use client';

import React, { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

interface PersonNodeData {
  label: string;
  role: string;
  isSelected: boolean;
  isDimmed: boolean;
  [key: string]: unknown;
}

function PersonNodeComponent({ data }: NodeProps) {
  const { label, role, isSelected, isDimmed } = data as unknown as PersonNodeData;
  const initials = (label as string)
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      <Handle type="source" position={Position.Right} style={{ background: '#818cf8', border: '2px solid #1e1b4b', width: 10, height: 10, right: -5 }} />
      <Handle type="target" position={Position.Right} style={{ background: '#818cf8', border: '2px solid #1e1b4b', width: 10, height: 10, right: -5 }} />
      <div
        className={`graph-node person-node ${isSelected ? 'selected' : ''} ${isDimmed ? 'dimmed' : ''}`}
        style={{ transition: 'opacity 0.3s ease, transform 0.2s ease, box-shadow 0.2s ease' }}
      >
        <div className="node-content">
          <div className="node-avatar">{initials}</div>
          <div className="node-info">
            <div className="node-name">{label as string}</div>
            {role && <div className="node-role">{role as string}</div>}
          </div>
          <div className="node-type-badge person-type-badge">Person</div>
        </div>
      </div>
    </>
  );
}

export const PersonNode = memo(PersonNodeComponent);
