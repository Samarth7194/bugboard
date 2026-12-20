import { useState } from 'react';
import * as api from '../api/issues';

const LIMITS = { title: 120, description: 2000, assignee: 60 };

// Mirrors the server's zod rules so most mistakes are caught before a request is sent
function validate(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = 'Title is required';
  else if (values.title.trim().length > LIMITS.title) errors.title = `Title must be ${LIMITS.title} characters or less`;
  if (values.description.length > LIMITS.description) errors.description = `Description must be ${LIMITS.description} characters or less`;
  if (values.assignee.length > LIMITS.assignee) errors.assignee = `Assignee must be ${LIMITS.assignee} characters or less`;
  return errors;
}

const emptyForm = { title: '', description: '', priority: 'medium', status: 'open', assignee: '' };

export default function IssueForm({ issue, onSaved, onCancel }) {
  const [values, setValues] = useState(issue ? { ...emptyForm, ...issue } : emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length) return;

    setSaving(true);
    const body = {
      title: values.title,
      description: values.description,
      priority: values.priority,
      status: values.status,
      assignee: values.assignee,
    };
    try {
      await (issue ? api.updateIssue(issue._id, body) : api.createIssue(body));
      onSaved();
    } catch (err) {
      setErrors(err.details ?? {});
      setFormError(err.message);
      setSaving(false);
    }
  };

  const field = (name) => ({
    value: values[name],
    onChange: set(name),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });
  const fieldError = (name) =>
    errors[name] && (
      <span className="error-text" id={`${name}-error`}>
        {errors[name]}
      </span>
    );

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>{issue ? 'Edit issue' : 'New issue'}</h2>

      {formError && (
        <p className="alert" role="alert">
          {formError}
        </p>
      )}

      <label className="field">
        <span>Title</span>
        <input type="text" maxLength={LIMITS.title + 20} placeholder="What is broken?" {...field('title')} />
        {fieldError('title')}
      </label>

      <label className="field">
        <span>Description</span>
        <textarea rows={4} placeholder="Steps to reproduce, expected vs actual…" {...field('description')} />
        {fieldError('description')}
      </label>

      <div className="row">
        <label className="field">
          <span>Priority</span>
          <select {...field('priority')}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        <label className="field">
          <span>Status</span>
          <select {...field('status')}>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </label>
      </div>

      <label className="field">
        <span>Assignee (optional)</span>
        <input type="text" placeholder="Who is on it?" {...field('assignee')} />
        {fieldError('assignee')}
      </label>

      <div className="row actions">
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving…' : issue ? 'Save changes' : 'Add issue'}
        </button>
        {issue && (
          <button className="btn btn-ghost" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
