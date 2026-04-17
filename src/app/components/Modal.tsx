'use client';

import React, { useState, useEffect } from 'react';
import { Person, Skill, Proficiency, ModalType } from '../types';

interface ModalProps {
  type: ModalType;
  people: Person[];
  skills: Skill[];
  editPerson?: Person | null;
  editSkill?: Skill | null;
  onClose: () => void;
  onAddPerson: (name: string, role: string) => void;
  onAddSkill: (name: string, category: string) => void;
  onAddConnection: (personId: string, skillId: string, proficiency: Proficiency) => void;
  onEditPerson: (id: string, name: string, role: string) => void;
  onEditSkill: (id: string, name: string, category: string) => void;
}

export default function Modal({
  type,
  people,
  skills,
  editPerson,
  editSkill,
  onClose,
  onAddPerson,
  onAddSkill,
  onAddConnection,
  onEditPerson,
  onEditSkill,
}: ModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [category, setCategory] = useState('');
  const [personId, setPersonId] = useState('');
  const [skillId, setSkillId] = useState('');
  const [proficiency, setProficiency] = useState<Proficiency>('familiar');

  useEffect(() => {
    if (type === 'editPerson' && editPerson) {
      setName(editPerson.name);
      setRole(editPerson.role);
    }
    if (type === 'editSkill' && editSkill) {
      setName(editSkill.name);
      setCategory(editSkill.category);
    }
    if (type === 'addConnection') {
      if (people.length > 0) setPersonId(people[0].id);
      if (skills.length > 0) setSkillId(skills[0].id);
    }
  }, [type, editPerson, editSkill, people, skills]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    switch (type) {
      case 'addPerson':
        if (!name.trim()) return;
        onAddPerson(name.trim(), role.trim());
        break;
      case 'addSkill':
        if (!name.trim()) return;
        onAddSkill(name.trim(), category.trim());
        break;
      case 'addConnection':
        if (!personId || !skillId) return;
        onAddConnection(personId, skillId, proficiency);
        break;
      case 'editPerson':
        if (!name.trim() || !editPerson) return;
        onEditPerson(editPerson.id, name.trim(), role.trim());
        break;
      case 'editSkill':
        if (!name.trim() || !editSkill) return;
        onEditSkill(editSkill.id, name.trim(), category.trim());
        break;
    }
    onClose();
  };

  const renderTitle = () => {
    switch (type) {
      case 'addPerson': return 'Add Person';
      case 'addSkill': return 'Add Skill';
      case 'addConnection': return 'Add Connection';
      case 'editPerson': return 'Edit Person';
      case 'editSkill': return 'Edit Skill';
      default: return '';
    }
  };

  const renderDescription = () => {
    switch (type) {
      case 'addPerson': return 'Add a new team member to the graph';
      case 'addSkill': return 'Add a new skill to track';
      case 'addConnection': return 'Connect a person to a skill';
      case 'editPerson': return 'Update team member details';
      case 'editSkill': return 'Update skill details';
      default: return '';
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{renderTitle()}</h2>
          <p className="modal-description">{renderDescription()}</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {(type === 'addPerson' || type === 'editPerson') && (
              <>
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input
                    className="form-input"
                    placeholder="e.g. John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Role (optional)</label>
                  <input
                    className="form-input"
                    placeholder="e.g. Frontend Engineer"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  />
                </div>
              </>
            )}

            {(type === 'addSkill' || type === 'editSkill') && (
              <>
                <div className="form-group">
                  <label className="form-label">Skill Name *</label>
                  <input
                    className="form-input"
                    placeholder="e.g. Python"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category (optional)</label>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">Select category...</option>
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="DevOps">DevOps</option>
                    <option value="Design">Design</option>
                    <option value="Data">Data</option>
                    <option value="Mobile">Mobile</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </>
            )}

            {type === 'addConnection' && (
              <>
                <div className="form-group">
                  <label className="form-label">Person *</label>
                  <select
                    className="form-select"
                    value={personId}
                    onChange={(e) => setPersonId(e.target.value)}
                    required
                  >
                    {people.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} {p.role ? `(${p.role})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Skill *</label>
                  <select
                    className="form-select"
                    value={skillId}
                    onChange={(e) => setSkillId(e.target.value)}
                    required
                  >
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} {s.category ? `(${s.category})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Proficiency Level *</label>
                  <select
                    className="form-select"
                    value={proficiency}
                    onChange={(e) => setProficiency(e.target.value as Proficiency)}
                    required
                  >
                    <option value="learning">🟡 Learning</option>
                    <option value="familiar">🔵 Familiar</option>
                    <option value="expert">🟢 Expert</option>
                  </select>
                </div>
              </>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {type?.startsWith('edit') ? 'Save Changes' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
