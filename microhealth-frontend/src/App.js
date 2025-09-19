
import React, { useState } from 'react';
// ...existing code...

function App() {
  // Logout handler
  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('jwt');
    setPage('login');
    setUser({ name: '' });
    setMedications([]);
    setNotes([]);
    setDoctorPatients([]);
    setAdherence(null);
    setError('');
  };
  // Doctor dashboard state
  const [doctorPatients, setDoctorPatients] = useState([]);
  const [adherence, setAdherence] = useState(null);
  const [page, setPage] = useState('login'); // 'login', 'doctor', 'patient'
  const [user, setUser] = useState({ name: 'John Doe' });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(localStorage.getItem('jwt') || null);
  const [error, setError] = useState('');

  // Medication state
  const [medications, setMedications] = useState([]);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');

  // Login handler with backend API
  const handleLogin = async (role) => {
    setError('');
    try {
      const response = await fetch('http://localhost:8080/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        throw new Error('Login failed');
      }
      const data = await response.json();
      setToken(data.token);
      localStorage.setItem('jwt', data.token);
      setPage(role);
      setUser({ name: username });

      // Fetch medications and notes for patient after login
      if (role === 'patient') {
        fetchMedications(data.token, username);
        fetchNotes(data.token, username);
      }
      // Fetch doctor dashboard data after doctor login
      if (role === 'doctor') {
        fetchDoctorDashboard(data.token, username);
      }
    } catch (err) {
      setError('Invalid credentials');
    }
  };

  // Fetch doctor dashboard data from backend
  const fetchDoctorDashboard = async (jwt, email) => {
    try {
      // Fetch patients for doctor
      const patientsRes = await fetch(`http://localhost:8080/api/recovery-progress/doctor/${email}`, {
        headers: {
          'Authorization': `Bearer ${jwt}`,
        },
      });
      if (!patientsRes.ok) throw new Error('Failed to fetch patients');
      const patientsData = await patientsRes.json();
      setDoctorPatients(patientsData);

      // Calculate adherence (example: average of all patients)
      if (patientsData.length > 0) {
        const adherenceValues = patientsData.map(p => p.adherence || 0);
        const avgAdherence = adherenceValues.reduce((a, b) => a + b, 0) / adherenceValues.length;
        setAdherence(Math.round(avgAdherence));
      } else {
        setAdherence(null);
      }
    } catch (err) {
      setError('Could not load doctor dashboard');
    }
  };

  // Fetch notes from backend
  const fetchNotes = async (jwt, email) => {
    try {
      // Replace with correct patient ID or email as needed
      const response = await fetch(`http://localhost:8080/api/recovery-progress/patient/${email}`, {
        headers: {
          'Authorization': `Bearer ${jwt}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch notes');
      }
      const notesData = await response.json();
      // Map backend notes to expected format
      setNotes(notesData.map(n => ({ text: n.notes, date: n.date })));
    } catch (err) {
      setError('Could not load notes');
    }
  };

  // Add new note to backend
  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    try {
      const response = await fetch('http://localhost:8080/api/recovery-progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          patientId: username, // Replace with correct patient ID if needed
          doctorId: '', // Optionally set doctorId
          notes: newNote,
          date: new Date().toISOString().slice(0, 10)
        }),
      });
      if (!response.ok) {
        throw new Error('Failed to add note');
      }
      setNewNote('');
      fetchNotes(token, username);
    } catch (err) {
      setError('Could not add note');
    }
  };

  // Fetch medications from backend
  const fetchMedications = async (jwt, email) => {
    try {
      // Replace with correct patient ID or email as needed
      const response = await fetch(`http://localhost:8080/api/prescriptions?email=${email}`, {
        headers: {
          'Authorization': `Bearer ${jwt}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch medications');
      }
      const meds = await response.json();
      setMedications(meds);
    } catch (err) {
      setError('Could not load medications');
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', background: '#f6f8fa', minHeight: '100vh' }}>
      {!token && page === 'login' && (
        <div style={{ maxWidth: 400, margin: '100px auto', background: '#fff', padding: 32, borderRadius: 8, boxShadow: '0 2px 8px #eee' }}>
          <h2 style={{ textAlign: 'center' }}>Sign in to your account</h2>
          <input
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            style={{ width: '100%', marginBottom: 8, padding: 8 }}
          />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={{ width: '100%', marginBottom: 8, padding: 8 }}
          />
          <div style={{ marginBottom: 16 }}>
            <input type="checkbox" id="remember" />
            <label htmlFor="remember" style={{ marginLeft: 4 }}>Remember me</label>
            <a href="#" style={{ float: 'right', color: '#4f46e5', fontSize: 12 }}>Forgot your password?</a>
          </div>
          <button onClick={() => handleLogin('doctor')} style={{ width: '100%', background: '#4f46e5', color: '#fff', padding: 10, border: 'none', borderRadius: 4, marginBottom: 8 }}>Sign in as Doctor</button>
          <button onClick={() => handleLogin('patient')} style={{ width: '100%', background: '#059669', color: '#fff', padding: 10, border: 'none', borderRadius: 4 }}>Sign in as Patient</button>
          {error && <p style={{ color: 'red' }}>{error}</p>}
        </div>
      )}

  {token && page === 'doctor' && (
    <div style={{ maxWidth: 900, margin: '40px auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Doctor Dashboard</h1>
        <button onClick={handleLogout} style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 16px' }}>Logout</button>
      </div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 32 }}>
        <div style={{ background: '#fff', padding: 24, borderRadius: 8, flex: 1 }}>
          <div>Total Patients</div>
          <div style={{ fontSize: 32, fontWeight: 700 }}>{doctorPatients.length}</div>
        </div>
        <div style={{ background: '#fff', padding: 24, borderRadius: 8, flex: 1 }}>
          <div>Average Adherence</div>
          <div style={{ fontSize: 32, fontWeight: 700 }}>{adherence !== null ? `${adherence}%` : 'N/A'}</div>
        </div>
      </div>
      <div>
        <h2>Patient Overview</h2>
        <div style={{ background: '#fff', borderRadius: 8, padding: 16 }}>
          {doctorPatients.length === 0 ? (
            <div>No patients found.</div>
          ) : (
            doctorPatients.map((patient, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ color: '#4f46e5', cursor: 'pointer' }} onClick={() => setPage('patient')}>{patient.patientName || 'Patient'}</span>
                <span style={{ color: patient.adherence < 80 ? '#ef4444' : '#22c55e', fontWeight: 600 }}>{patient.adherence ? `${patient.adherence}%` : 'N/A'}</span>
              </div>
            ))
          )}
        </div>
      </div>
      <div style={{ marginTop: 32 }}>
        <h2>Patient Adherence Distribution</h2>
        <div style={{ background: '#ede9fe', borderRadius: 8, padding: 24 }}>
          {/* Simple bar chart mockup */}
          <div style={{ display: 'flex', alignItems: 'flex-end', height: 120 }}>
            {doctorPatients.map((patient, idx) => (
              <div key={idx} style={{ width: 120, height: (patient.adherence || 0) * 1.2, background: '#a78bfa', marginRight: 32, textAlign: 'center' }}>
                {patient.patientName || 'Patient'}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )}

  {token && page === 'patient' && (
    <div style={{ maxWidth: 900, margin: '40px auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Welcome, {user.name}</h2>
        <button onClick={handleLogout} style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 16px' }}>Logout</button>
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        <div style={{ background: '#fff', padding: 24, borderRadius: 8, flex: 2 }}>
          <h3>Your Medications</h3>
          {medications.length === 0 ? (
            <div>No medications found.</div>
          ) : (
            medications.map((med, idx) => (
              <div key={idx} style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{med.name} ({med.dosage})</div>
                  <div style={{ color: '#6b7280' }}>{med.time || ''}</div>
                </div>
                {med.taken ? (
                  <span style={{ background: '#d1fae5', color: '#059669', padding: '4px 12px', borderRadius: 4 }}>Taken</span>
                ) : (
                  <button style={{ background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: 4, padding: '4px 12px' }}>Mark as Taken</button>
                )}
              </div>
            ))
          )}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ background: '#fff', padding: 24, borderRadius: 8, marginBottom: 16 }}>
            <div>Adherence</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: '#4f46e5' }}>50%</div>
          </div>
          <div style={{ background: '#fff', padding: 24, borderRadius: 8 }}>
            <div>Your Notes</div>
            {notes.length === 0 ? (
              <div>No notes found.</div>
            ) : (
              notes.map((note, idx) => (
                <div key={idx} style={{ background: '#f3f4f6', padding: 8, borderRadius: 4, marginBottom: 8 }}>
                  {note.text}
                  <div style={{ fontSize: 12, color: '#6b7280' }}>{note.date}</div>
                </div>
              ))
            )}
            <textarea
              placeholder="Add a new note..."
              value={newNote}
              onChange={e => setNewNote(e.target.value)}
              style={{ width: '100%', marginBottom: 8, padding: 8 }}
            />
            <button
              style={{ width: '100%', background: '#4f46e5', color: '#fff', padding: 10, border: 'none', borderRadius: 4 }}
              onClick={handleAddNote}
            >Add Note</button>
          </div>
        </div>
      </div>
    </div>
  )}
    </div>
  );
}

export default App;
