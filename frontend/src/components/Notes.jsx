import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('medium');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  const loadNotes = async (token) => {
    try {
      const response = await axios.get(`${API_BASE}/api/notes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNotes(response.data.notes || []);
    } catch (err) {
      localStorage.removeItem('token');
      navigate('/login');
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    loadNotes(token);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleEdit = (note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setPriority(note.priority || 'medium');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setPriority('medium');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    const token = localStorage.getItem('token');

    if (!title.trim() || !content.trim()) {
      setError('Title and content are required.');
      return;
    }

    setSaving(true);

    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `${API_BASE}/api/notes/${editingId}` : `${API_BASE}/api/notes`;

      await axios({
        method,
        url,
        data: { title, content, priority },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTitle('');
      setContent('');
      setPriority('medium');
      setEditingId(null);
      await loadNotes(token);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        setError(err.response?.data?.message || 'Unable to save note.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return;
    }

    const token = localStorage.getItem('token');

    try {
      await axios.delete(`${API_BASE}/api/notes/${noteId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      await loadNotes(token);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        setError(err.response?.data?.message || 'Unable to delete note.');
      }
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: '#ff4444',
      medium: '#ffdd00',
      high: '#44dd44',
    };
    return colors[priority] || colors.medium;
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
    };
    return labels[priority] || 'Medium';
  };

  return (
    <div className="note-view">
      <div className="note-header">
        <div>
          <h2 className="heading">Your Notes</h2>
          <p className="helper-text">Protected notes saved to your account.</p>
        </div>
        <button className="button button-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      <form className="note-form" onSubmit={handleSave}>
        <div className="form-group">
          <label className="label">{editingId ? 'Edit' : 'Add'} Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input"
            placeholder="Note title"
            required
          />
        </div>
        <div className="form-group">
          <label className="label">{editingId ? 'Edit' : 'Add'} Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="input"
            rows={4}
            placeholder="Write your note here"
            required
          />
        </div>
        <div className="form-group">
          <label className="label">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="input"
          >
            <option value="low">Low Priority (Red)</option>
            <option value="medium">Medium Priority (Yellow)</option>
            <option value="high">High Priority (Green)</option>
          </select>
        </div>
        <div className="form-buttons">
          <button type="submit" className="button" disabled={saving}>
            {saving ? (editingId ? 'Updating...' : 'Saving...') : editingId ? 'Update Note' : 'Save Note'}
          </button>
          {editingId && (
            <button type="button" className="button button-cancel" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {notes.length === 0 ? (
        <p className="helper-text">No notes available yet.</p>
      ) : (
        notes.map((note) => {
          const notePriority = note.priority || 'medium';
          const priorityColor = getPriorityColor(notePriority);
          const priorityLabel = getPriorityLabel(notePriority);

          return (
            <div key={note.id} className="note-card">
              <div className="note-header-card">
                <div>
                  <h3 className="note-title">{note.title}</h3>
                  <div
                    style={{
                      display: 'inline-block',
                      backgroundColor: priorityColor,
                      color: notePriority === 'medium' ? '#000' : '#fff',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      marginTop: '8px',
                    }}
                  >
                    {priorityLabel} Priority
                  </div>
                </div>
                <div className="note-actions">
                  <button
                    className="button-icon button-edit"
                    onClick={() => handleEdit(note)}
                    title="Edit note"
                  >
                    ✎
                  </button>
                  <button
                    className="button-icon button-delete"
                    onClick={() => handleDelete(note.id)}
                    title="Delete note"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <p className="note-body">{note.content}</p>
            </div>
          );
        })
      )}
    </div>
  );
};

export default Notes;
