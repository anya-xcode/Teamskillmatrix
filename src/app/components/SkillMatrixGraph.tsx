'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { PersonNode } from './PersonNode';
import { SkillNode } from './SkillNode';
import DetailPanel from './DetailPanel';
import Modal from './Modal';
import SummaryPanel from './SummaryPanel';
import { Person, Skill, Connection, Proficiency, ModalType, SelectedNode } from '../types';
import { loadGraphState, saveGraphState, clearGraphState } from '../data';
import { v4 as uuidv4 } from 'uuid';

const nodeTypes = {
  person: PersonNode,
  skill: SkillNode,
};

const proficiencyColors: Record<Proficiency, string> = {
  expert: '#34d399',
  familiar: '#60a5fa',
  learning: '#fbbf24',
};

// Group skills by category for a cleaner layout
const categoryOrder = ['Frontend', 'Backend', 'DevOps', 'Design', 'Data', 'Mobile', 'Other', ''];

function buildLayout(people: Person[], skills: Skill[]) {
  const personSpacing = 150;
  const skillSpacing = 110;
  const categoryGap = 30; // Extra gap between categories
  const personX = 50;
  const skillX = 750;

  const personPositions: Record<string, { x: number; y: number }> = {};
  const skillPositions: Record<string, { x: number; y: number }> = {};

  // Sort skills by category for grouped layout
  const sortedSkills = [...skills].sort((a, b) => {
    const aIdx = categoryOrder.indexOf(a.category) === -1 ? categoryOrder.length : categoryOrder.indexOf(a.category);
    const bIdx = categoryOrder.indexOf(b.category) === -1 ? categoryOrder.length : categoryOrder.indexOf(b.category);
    return aIdx - bIdx;
  });

  // Position skills with category grouping
  let currentY = 40;
  let lastCategory = '';
  sortedSkills.forEach((s) => {
    if (lastCategory && s.category !== lastCategory) {
      currentY += categoryGap;
    }
    skillPositions[s.id] = { x: skillX, y: currentY };
    currentY += skillSpacing;
    lastCategory = s.category;
  });

  const skillTotalHeight = currentY - skillSpacing;
  const personTotalHeight = (people.length - 1) * personSpacing;
  const personStartY = Math.max(40, (skillTotalHeight - personTotalHeight) / 2);

  people.forEach((p, i) => {
    personPositions[p.id] = {
      x: personX,
      y: personStartY + i * personSpacing,
    };
  });

  return { personPositions, skillPositions };
}

export default function SkillMatrixGraph() {
  const [people, setPeople] = useState<Person[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedNode, setSelectedNode] = useState<SelectedNode | null>(null);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [editPerson, setEditPerson] = useState<Person | null>(null);
  const [editSkill, setEditSkill] = useState<Skill | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load data from localStorage on mount
  useEffect(() => {
    const state = loadGraphState();
    setPeople(state.people);
    setSkills(state.skills);
    setConnections(state.connections);
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (isLoaded) {
      saveGraphState({ people, skills, connections });
    }
  }, [people, skills, connections, isLoaded]);

  // Build React Flow nodes
  const flowNodes: Node[] = useMemo(() => {
    if (!isLoaded) return [];

    const { personPositions, skillPositions } = buildLayout(people, skills);
    const connectedIds = new Set<string>();

    if (selectedNode) {
      connectedIds.add(selectedNode.id);
      connections.forEach((c) => {
        if (selectedNode.type === 'person' && c.personId === selectedNode.id) {
          connectedIds.add(c.skillId);
        }
        if (selectedNode.type === 'skill' && c.skillId === selectedNode.id) {
          connectedIds.add(c.personId);
        }
      });
    }

    const personNodes: Node[] = people.map((p) => ({
      id: p.id,
      type: 'person',
      position: personPositions[p.id] || { x: 80, y: 100 },
      data: {
        label: p.name,
        role: p.role,
        isSelected: selectedNode?.id === p.id,
        isDimmed: selectedNode !== null && !connectedIds.has(p.id),
      },
    }));

    const skillNodes: Node[] = skills.map((s) => ({
      id: s.id,
      type: 'skill',
      position: skillPositions[s.id] || { x: 550, y: 100 },
      data: {
        label: s.name,
        category: s.category,
        isSelected: selectedNode?.id === s.id,
        isDimmed: selectedNode !== null && !connectedIds.has(s.id),
      },
    }));

    return [...personNodes, ...skillNodes];
  }, [people, skills, connections, selectedNode, isLoaded]);

  // Build React Flow edges
  const flowEdges: Edge[] = useMemo(() => {
    if (!isLoaded) return [];

    const connectedEdgeIds = new Set<string>();
    if (selectedNode) {
      connections.forEach((c) => {
        if (
          (selectedNode.type === 'person' && c.personId === selectedNode.id) ||
          (selectedNode.type === 'skill' && c.skillId === selectedNode.id)
        ) {
          connectedEdgeIds.add(`${c.personId}-${c.skillId}`);
        }
      });
    }

    return connections.map((c) => {
      const edgeId = `${c.personId}-${c.skillId}`;
      const isHighlighted = selectedNode === null || connectedEdgeIds.has(edgeId);
      const isActive = connectedEdgeIds.has(edgeId);
      return {
        id: edgeId,
        source: c.personId,
        target: c.skillId,
        type: 'default',
        label: isHighlighted ? c.proficiency.toUpperCase() : '',
        animated: c.proficiency === 'learning' && isHighlighted,
        style: {
          stroke: proficiencyColors[c.proficiency],
          strokeWidth: isActive ? 3 : isHighlighted ? 2 : 1,
          opacity: isHighlighted ? 0.85 : 0.06,
          transition: 'opacity 0.3s ease, stroke-width 0.3s ease',
        },
        labelStyle: {
          fill: '#f1f5f9',
          fontWeight: 700,
          fontSize: 9,
          letterSpacing: '0.8px',
          opacity: isHighlighted ? 1 : 0,
        },
        labelBgStyle: {
          fill: proficiencyColors[c.proficiency],
          fillOpacity: isHighlighted ? 0.2 : 0,
          stroke: proficiencyColors[c.proficiency],
          strokeWidth: isHighlighted ? 1 : 0,
          strokeOpacity: 0.4,
          rx: 6,
          ry: 6,
        },
        labelBgPadding: [8, 5] as [number, number],
        labelBgBorderRadius: 6,
      };
    });
  }, [connections, selectedNode, isLoaded]);

  const [nodes, setNodes, onNodesChange] = useNodesState(flowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(flowEdges);

  // Sync flowNodes/flowEdges into state
  useEffect(() => {
    setNodes(flowNodes);
  }, [flowNodes, setNodes]);

  useEffect(() => {
    setEdges(flowEdges);
  }, [flowEdges, setEdges]);

  // Node click handler
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    const type = node.type === 'person' ? 'person' : 'skill';
    setSelectedNode((prev) =>
      prev?.id === node.id ? null : { id: node.id, type }
    );
  }, []);

  // Pane click - deselect
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  // CRUD: Add Person
  const handleAddPerson = useCallback((name: string, role: string) => {
    const newPerson: Person = { id: `p-${uuidv4().slice(0, 8)}`, name, role };
    setPeople((prev) => [...prev, newPerson]);
  }, []);

  // CRUD: Add Skill
  const handleAddSkill = useCallback((name: string, category: string) => {
    const newSkill: Skill = { id: `s-${uuidv4().slice(0, 8)}`, name, category };
    setSkills((prev) => [...prev, newSkill]);
  }, []);

  // CRUD: Add Connection
  const handleAddConnection = useCallback(
    (personId: string, skillId: string, proficiency: Proficiency) => {
      const exists = connections.find(
        (c) => c.personId === personId && c.skillId === skillId
      );
      if (exists) {
        // Update existing
        setConnections((prev) =>
          prev.map((c) =>
            c.personId === personId && c.skillId === skillId
              ? { ...c, proficiency }
              : c
          )
        );
      } else {
        setConnections((prev) => [...prev, { personId, skillId, proficiency }]);
      }
    },
    [connections]
  );

  // CRUD: Edit Person
  const handleEditPerson = useCallback((id: string, name: string, role: string) => {
    setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, name, role } : p)));
  }, []);

  // CRUD: Edit Skill
  const handleEditSkill = useCallback((id: string, name: string, category: string) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, name, category } : s)));
  }, []);

  // CRUD: Delete Node
  const handleDeleteNode = useCallback(() => {
    if (!selectedNode) return;
    if (selectedNode.type === 'person') {
      setPeople((prev) => prev.filter((p) => p.id !== selectedNode.id));
      setConnections((prev) => prev.filter((c) => c.personId !== selectedNode.id));
    } else {
      setSkills((prev) => prev.filter((s) => s.id !== selectedNode.id));
      setConnections((prev) => prev.filter((c) => c.skillId !== selectedNode.id));
    }
    setSelectedNode(null);
  }, [selectedNode]);

  // CRUD: Remove Connection (edge)
  const handleRemoveConnection = useCallback((personId: string, skillId: string) => {
    setConnections((prev) =>
      prev.filter((c) => !(c.personId === personId && c.skillId === skillId))
    );
  }, []);

  // Edit handlers
  const handleOpenEdit = useCallback(() => {
    if (!selectedNode) return;
    if (selectedNode.type === 'person') {
      const person = people.find((p) => p.id === selectedNode.id);
      if (person) {
        setEditPerson(person);
        setModalType('editPerson');
      }
    } else {
      const skill = skills.find((s) => s.id === selectedNode.id);
      if (skill) {
        setEditSkill(skill);
        setModalType('editSkill');
      }
    }
  }, [selectedNode, people, skills]);

  // Reset data
  const handleReset = useCallback(() => {
    if (window.confirm('Reset all data to seed values? This cannot be undone.')) {
      clearGraphState();
      const state = loadGraphState();
      setPeople(state.people);
      setSkills(state.skills);
      setConnections(state.connections);
      setSelectedNode(null);
    }
  }, []);

  if (!isLoaded) {
    return (
      <div className="app-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">⚡</div>
            <div>
              <h1>SkillMatrix</h1>
              <p>Team Skill Visualizer</p>
            </div>
          </div>
        </div>

        <div className="sidebar-actions">
          <button
            className="sidebar-btn sidebar-btn-person"
            onClick={() => setModalType('addPerson')}
          >
            <span className="sidebar-btn-icon">👤</span>
            Add Person
          </button>
          <button
            className="sidebar-btn sidebar-btn-skill"
            onClick={() => setModalType('addSkill')}
          >
            <span className="sidebar-btn-icon">💡</span>
            Add Skill
          </button>
          <button
            className="sidebar-btn sidebar-btn-connection"
            onClick={() => setModalType('addConnection')}
          >
            <span className="sidebar-btn-icon">🔗</span>
            Add Connection
          </button>
        </div>

        <div className="sidebar-divider" />

        <SummaryPanel people={people} skills={skills} connections={connections} />

        <div style={{ padding: '0 20px 20px', marginTop: 'auto' }}>
          <button
            onClick={handleReset}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid rgba(251, 113, 133, 0.1)',
              background: 'rgba(251, 113, 133, 0.05)',
              color: 'var(--accent-rose)',
              fontSize: '11px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(251, 113, 133, 0.1)')}
            onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(251, 113, 133, 0.05)')}
          >
            Reset All Data
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="main-area">
        {/* Top Bar */}
        <div className="top-bar">
          <div className="top-bar-left">
            <div className="top-bar-stats">
              <div className="top-bar-stat">
                <div className="top-bar-stat-dot person" />
                <span>{people.length} People</span>
              </div>
              <div className="top-bar-stat">
                <div className="top-bar-stat-dot skill" />
                <span>{skills.length} Skills</span>
              </div>
              <div className="top-bar-stat">
                <div className="top-bar-stat-dot edge" />
                <span>{connections.length} Connections</span>
              </div>
            </div>
          </div>
        </div>

        {/* Graph */}
        <div className="graph-canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange as OnNodesChange<Node>}
            onEdgesChange={onEdgesChange as OnEdgesChange<Edge>}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.4, maxZoom: 1 }}
            minZoom={0.2}
            maxZoom={2.5}
            proOptions={{ hideAttribution: true }}
            defaultEdgeOptions={{ type: 'default' }}
          >
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="rgba(255,255,255,0.04)" />
            <Controls />
            <MiniMap
              nodeColor={(n) => (n.type === 'person' ? '#6366f1' : '#22d3ee')}
              maskColor="rgba(10, 14, 26, 0.8)"
              style={{ background: '#111827' }}
            />
          </ReactFlow>

          {/* Legend */}
          <div className="legend">
            <div className="legend-item">
              <div className="legend-line" style={{ background: '#34d399' }} />
              Expert
            </div>
            <div className="legend-item">
              <div className="legend-line" style={{ background: '#60a5fa' }} />
              Familiar
            </div>
            <div className="legend-item">
              <div className="legend-line" style={{ background: '#fbbf24' }} />
              Learning
            </div>
          </div>
        </div>

        {/* Detail Panel */}
        {selectedNode && (
          <DetailPanel
            selectedId={selectedNode.id}
            selectedType={selectedNode.type}
            people={people}
            skills={skills}
            connections={connections}
            onClose={() => setSelectedNode(null)}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteNode}
            onRemoveConnection={handleRemoveConnection}
          />
        )}
      </div>

      {/* Modals */}
      {modalType && (
        <Modal
          type={modalType}
          people={people}
          skills={skills}
          editPerson={editPerson}
          editSkill={editSkill}
          onClose={() => {
            setModalType(null);
            setEditPerson(null);
            setEditSkill(null);
          }}
          onAddPerson={handleAddPerson}
          onAddSkill={handleAddSkill}
          onAddConnection={handleAddConnection}
          onEditPerson={handleEditPerson}
          onEditSkill={handleEditSkill}
        />
      )}
    </div>
  );
}
