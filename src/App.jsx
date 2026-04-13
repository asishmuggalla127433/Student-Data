import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:4000/api/students';

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', rollno: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch all students
  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await axios.get(API_URL);
      setStudents(res.data);
      setError('');
    } catch (error) {
      console.error('Error fetching students:', error);
      setError('Failed to fetch students. Make sure backend is running.');
    }
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prevForm) => ({
      ...prevForm,
      [name]: value
    }));
  };

  // Submit (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!form.name || !form.email || !form.rollno) {
      setError('Please fill all fields');
      setLoading(false);
      return;
    }

    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, form);
        alert('Student updated successfully! ✅');
      } else {
        await axios.post(API_URL, form);
        alert('Student added successfully! ✅');
      }
      // Reset form
      setForm({ name: '', email: '', rollno: '' });
      setEditingId(null);
      fetchStudents();
    } catch (error) {
      console.error('Error saving student:', error);
      setError(error.response?.data?.error || 'Failed to save student');
    } finally {
      setLoading(false);
    }
  };

  // Edit student
  const handleEdit = (student) => {
    setForm({
      name: student.name,
      email: student.email,
      rollno: student.rollno
    });
    setEditingId(student._id);
    // Scroll to top to see form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete student
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/${id}`);
      alert('Student deleted successfully! 🗑️');
      fetchStudents();
    } catch (error) {
      console.error('Error deleting student:', error);
      setError('Failed to delete student');
    }
  };

  return (
    <div className="container mt-4">
      <h1 className="text-center mb-4">🎓 Student Data Management</h1>

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger mb-3" role="alert">
          {error}
        </div>
      )}

      {/* Form */}
      <div className="card mb-4">
        <div className="card-body">
          <h5>{editingId ? '✏️ Edit Student' : '➕ Add Student'}</h5>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="Name"
                value={form.name}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
            <div className="mb-3">
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
            <div className="mb-3">
              <input
                type="number"
                name="rollno"
                className="form-control"
                placeholder="Roll Number"
                value={form.rollno}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
            <button 
              type="submit" 
              className="btn btn-primary me-2"
              disabled={loading}
            >
              {loading ? 'Saving...' : editingId ? 'Update Student' : 'Add Student'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setForm({ name: '', email: '', rollno: '' });
                  setEditingId(null);
                  setError('');
                }}
                disabled={loading}
              >
                Cancel
              </button>
            )}
          </form>
        </div>
      </div>

      {/* Student List */}
      <div className="card">
        <div className="card-body">
          <h5>📋 Student List</h5>
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Roll No</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <tr key={student._id || index}>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>{student.rollno}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => handleEdit(student)}
                      disabled={loading}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(student._id)}
                      disabled={loading}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {students.length === 0 && (
            <p className="text-muted">No students found. Add your first student above!</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;