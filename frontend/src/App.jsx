import { useCallback, useEffect, useState } from "react";
import { MOCK_USERS } from "./data/mockAllocationData.js";
import { mockAllocationService } from "./services/mockAllocationService.js";

const loginOptions = MOCK_USERS.map((user) => [
  user.email,
  user.role === "student"
    ? `${user.name} (${user.studentId})`
    : `${user.name} (Warden)`
]);

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("hostelToken") ?? "");
  const [user, setUser] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [requests, setRequests] = useState([]);
  const [active, setActive] = useState(null);
  const [history, setHistory] = useState([]);
  const [email, setEmail] = useState(loginOptions[0][0]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const refresh = useCallback(async (currentUser) => {
    const data = currentUser.role === "student"
      ? mockAllocationService.getStudentDashboard(currentUser.id)
      : mockAllocationService.getWardenDashboard();

    setRooms(data.rooms ?? []);
    setRequests(data.requests ?? []);
    setActive(data.active ?? null);
    setHistory(data.history ?? []);
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);

    async function restoreSession() {
      try {
        const currentUser = mockAllocationService.getCurrentUser(token);
        if (cancelled) return;
        setUser(currentUser);
        await refresh(currentUser);
      } catch (err) {
        if (cancelled) return;
        setToken("");
        localStorage.removeItem("hostelToken");
        setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    restoreSession();
    return () => { cancelled = true; };
  }, [refresh, token]);

  async function login(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = mockAllocationService.signIn(email);
      localStorage.setItem("hostelToken", result.token);
      setUser(result.user);
      setToken(result.token);
      setMessage(`Signed in as ${result.user.name}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function runAction(action, successMessage) {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await action();
      setMessage(successMessage);
      await refresh(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("hostelToken");
    setToken("");
    setUser(null);
    setRooms([]);
    setRequests([]);
    setActive(null);
    setHistory([]);
    setMessage("");
    setError("");
  }

  function vacateRoom() {
    if (!window.confirm("Vacate this room? This will make your seat available again.")) return;
    runAction(
      () => mockAllocationService.vacateRoom(user.id),
      "You have vacated your room."
    );
  }

  if (!token || !user) {
    return (
      <main className="login-shell">
        <form className="login-card" onSubmit={login}>
          <div className="eyebrow">HOSTEL SERVICES</div>
          <h1>Room allocation</h1>
          <p>Temporary frontend demo sign-in.</p>
          <label htmlFor="account">Select a demo account</label>
          <select id="account" value={email} onChange={(event) => setEmail(event.target.value)}>
            {loginOptions.map(([value, label]) => (
              <option value={value} key={value}>{label}</option>
            ))}
          </select>
          <button disabled={loading}>{loading ? "Signing in..." : "Continue"}</button>
          <p className="hint">Demo accounts use browser localStorage and do not require a backend.</p>
          <Notice message={message} error={error} />
        </form>
      </main>
    );
  }

  const isStudent = user.role === "student";
  const pendingRequests = requests.filter((request) => request.status === "pending");
  const hasPendingApplication = pendingRequests.length > 0;

  return (
    <main className="page-shell">
      <header className="topbar">
        <div><span className="eyebrow">HOSTEL SERVICES</span><h1>Room allocation</h1></div>
        <div className="identity">
          <span>{user.name}<small>{isStudent ? user.studentId : "Warden"}</small></span>
          <button className="secondary" onClick={logout}>Sign out</button>
        </div>
      </header>
      <Notice message={message} error={error} />
      {loading && <div className="loading">Loading...</div>}

      {isStudent ? (
        <div className="columns">
          <section className="panel">
            <h2>Available rooms</h2>
            {rooms.length ? <div className="room-grid">{rooms.map((room) => (
              <article className="room-card" key={room._id}>
                <div className="room-number">Room {room.roomNo}</div>
                <p>{room.building} · Floor {room.floor}</p>
                <p>Capacity {room.capacity} · Occupied {room.occupiedSeats}</p>
                <p>{room.availableSeats} seats available · ${room.monthlyRent}/month</p>
                <button
                  disabled={loading || Boolean(active) || hasPendingApplication}
                  onClick={() => runAction(
                    () => mockAllocationService.applyForRoom(user.id, room._id),
                    "Your room application has been submitted."
                  )}
                >Apply</button>
              </article>
            ))}</div> : <p className="muted">No rooms currently have an available seat.</p>}
            {(active || hasPendingApplication) && (
              <p className="hint">You must have no pending application or active allocation to apply.</p>
            )}
          </section>

          <section className="panel">
            <h2>My application status</h2>
            {requests.length ? requests.map((request) => (
              <div className="list-row" key={request._id}>
                <span>
                  Room {request.roomId?.roomNo ?? "—"}
                  <small>Submitted {date(request.createdAt)}</small>
                </span>
                <span className={`badge ${request.status}`}>
                  {statusLabel(request.status)}
                </span>
              </div>
            )) : <p className="muted">You have no room applications.</p>}
          </section>

          <section className="panel">
            <h2>Current room</h2>
            {active ? (
              <div className="current-room">
                <div className="room-number">Room {active.roomId?.roomNo}</div>
                <p>{active.roomId?.building} · Floor {active.roomId?.floor}</p>
                <p>${active.roomId?.monthlyRent}/month</p>
                <p>Allocated {date(active.startDate)}</p>
                <p>Status <span className={`badge ${active.status}`}>{statusLabel(active.status)}</span></p>
                <button className="danger" disabled={loading} onClick={vacateRoom}>Vacate room</button>
              </div>
            ) : <p className="muted">You do not have an active allocation.</p>}
          </section>

          <section className="panel">
            <h2>Allocation history</h2>
            {history.length ? history.map((allocation) => (
              <div className="list-row" key={allocation._id}>
                <span>
                  Room {allocation.roomId?.roomNo ?? "—"}
                  <small>{date(allocation.startDate)} – {date(allocation.endDate)}</small>
                </span>
                <span className={`badge ${allocation.status}`}>
                  {statusLabel(allocation.status)}
                </span>
              </div>
            )) : <p className="muted">No allocation history yet.</p>}
          </section>
        </div>
      ) : (
        <section className="panel">
          <h2>Pending room applications <span className="count">{requests.length}</span></h2>
          {requests.length ? (
            <div className="table-wrap"><table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Student ID</th>
                  <th>Requested room</th>
                  <th>Room details</th>
                  <th>Request date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>{requests.map((request) => (
                <tr key={request._id}>
                  <td>{request.userId?.name}</td>
                  <td>{request.userId?.studentId}</td>
                  <td>{request.roomId?.roomNo}</td>
                  <td>
                    {request.roomId?.building} · Floor {request.roomId?.floor}
                    <small>{request.roomId?.occupiedSeats}/{request.roomId?.capacity} occupied</small>
                  </td>
                  <td>{date(request.createdAt)}</td>
                  <td className="actions">
                    <button disabled={loading} onClick={() => runAction(
                      () => mockAllocationService.approveApplication(request._id),
                      "Request approved and room allocated."
                    )}>Approve</button>
                    <button className="danger" disabled={loading} onClick={() => runAction(
                      () => mockAllocationService.rejectApplication(request._id),
                      "Request rejected."
                    )}>Reject</button>
                  </td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <p className="muted">There are no pending room applications.</p>}
        </section>
      )}
      <footer>Hostel Room Allocation and Complaints · Temporary frontend demo</footer>
    </main>
  );
}

function Notice({ message, error }) {
  if (!message && !error) return null;
  return <div className={`notice ${error ? "error" : "success"}`} role="status">{error || message}</div>;
}

function statusLabel(status) {
  return status ? `${status.charAt(0).toUpperCase()}${status.slice(1)}` : "—";
}

function date(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}
