  test('renders patient dashboard with medications and notes (mock)', async () => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/Username/i), { target: { value: 'patientuser' } });
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { value: 'patientpass' } });
    // Mock fetch for login, medications, and notes
    global.fetch = jest.fn()
      .mockImplementationOnce(() => Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ token: 'mocktoken' })
      }))
      .mockImplementationOnce(() => Promise.resolve({
        ok: true,
        json: () => Promise.resolve([
          { name: 'TestMed', dosage: '5mg', time: '9:00 AM', taken: false }
        ])
      }))
      .mockImplementationOnce(() => Promise.resolve({
        ok: true,
        json: () => Promise.resolve([
          { notes: 'Test note', date: '2025-09-20' }
        ])
      }));
    fireEvent.click(screen.getByText(/Sign in as Patient/i));
    expect(await screen.findByText(/Your Medications/i)).toBeInTheDocument();
    expect(screen.getByText(/TestMed/i)).toBeInTheDocument();
    expect(screen.getByText(/Your Notes/i)).toBeInTheDocument();
    expect(screen.getByText(/Test note/i)).toBeInTheDocument();
    global.fetch.mockRestore && global.fetch.mockRestore();
  });

  test('add note in patient dashboard (mock)', async () => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/Username/i), { target: { value: 'patientuser' } });
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { value: 'patientpass' } });
    // Mock fetch for login, medications, notes, and add note
    global.fetch = jest.fn()
      .mockImplementationOnce(() => Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ token: 'mocktoken' })
      }))
      .mockImplementationOnce(() => Promise.resolve({
        ok: true,
        json: () => Promise.resolve([])
      }))
      .mockImplementationOnce(() => Promise.resolve({
        ok: true,
        json: () => Promise.resolve([])
      }))
      .mockImplementationOnce(() => Promise.resolve({
        ok: true,
        json: () => Promise.resolve({})
      }))
      .mockImplementationOnce(() => Promise.resolve({
        ok: true,
        json: () => Promise.resolve([
          { notes: 'New test note', date: '2025-09-20' }
        ])
      }));
    fireEvent.click(screen.getByText(/Sign in as Patient/i));
    const textarea = await screen.findByPlaceholderText(/Add a new note/i);
    fireEvent.change(textarea, { target: { value: 'New test note' } });
    fireEvent.click(screen.getByText(/Add Note/i));
    expect(await screen.findByText(/New test note/i)).toBeInTheDocument();
    global.fetch.mockRestore && global.fetch.mockRestore();
  });
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

describe('Microhealth App', () => {
  test('renders login form', () => {
    render(<App />);
    expect(screen.getByText(/Sign in to your account/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Username/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Password/i)).toBeInTheDocument();
  });

  test('shows error on login with empty fields', async () => {
    render(<App />);
    fireEvent.click(screen.getByText(/Sign in as Doctor/i));
    expect(await screen.findByText(/Invalid credentials/i)).toBeInTheDocument();
  });

  test('renders dashboard after login (mock)', async () => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/Username/i), { target: { value: 'testuser' } });
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { value: 'testpass' } });
    // Mock fetch to always succeed
    global.fetch = jest.fn(() => Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ token: 'mocktoken' })
    }));
    fireEvent.click(screen.getByText(/Sign in as Doctor/i));
    // Wait for dashboard to appear
    expect(await screen.findByText(/Doctor Dashboard/i)).toBeInTheDocument();
    // Restore fetch
    global.fetch.mockRestore && global.fetch.mockRestore();
  });

  test('logout button resets to login', async () => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/Username/i), { target: { value: 'testuser' } });
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { value: 'testpass' } });
    global.fetch = jest.fn(() => Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ token: 'mocktoken' })
    }));
    fireEvent.click(screen.getByText(/Sign in as Doctor/i));
    const logoutBtn = await screen.findByText(/Logout/i);
    fireEvent.click(logoutBtn);
    expect(screen.getByText(/Sign in to your account/i)).toBeInTheDocument();
    global.fetch.mockRestore && global.fetch.mockRestore();
  });
});
