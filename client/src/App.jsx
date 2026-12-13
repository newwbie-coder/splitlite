import { useEffect, useState } from 'react';
import { api } from './api';
import './App.css';

function money(n) {
  return `₹${Number(n).toFixed(2)}`;
}

export default function App() {
  const [groups, setGroups] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [groupName, setGroupName] = useState('');
  const [membersText, setMembersText] = useState('');

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');

  async function loadGroups() {
    const data = await api.listGroups();
    setGroups(data);
  }

  async function loadDetail(id) {
    const data = await api.getGroup(id);
    setDetail(data);
    setPaidBy(data.group.members[0] || '');
  }

  useEffect(() => {
    (async () => {
      try {
        await loadGroups();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    (async () => {
      try {
        setError('');
        await loadDetail(selectedId);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [selectedId]);

  async function handleCreateGroup(e) {
    e.preventDefault();
    try {
      setError('');
      const members = membersText.split(',').map((m) => m.trim()).filter(Boolean);
      const group = await api.createGroup({ name: groupName, members });
      setGroupName('');
      setMembersText('');
      await loadGroups();
      setSelectedId(group._id);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddExpense(e) {
    e.preventDefault();
    try {
      setError('');
      const data = await api.addExpense(selectedId, {
        description,
        amount: Number(amount),
        paidBy,
      });
      setDetail(data);
      setDescription('');
      setAmount('');
      await loadGroups();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <main className="page"><p>Loading…</p></main>;

  return (
    <main className="page">
      <header className="hero">
        <h1>SplitLite</h1>
        <p>Personal expense splitter — groups, equal splits, who owes whom.</p>
      </header>

      {error && <div className="banner error">{error}</div>}

      <section className="grid">
        <div className="card">
          <h2>Your groups</h2>
          {groups.length === 0 ? (
            <p className="muted">No groups yet. Create one below.</p>
          ) : (
            <ul className="list">
              {groups.map((g) => (
                <li key={g._id}>
                  <button
                    className={selectedId === g._id ? 'row active' : 'row'}
                    onClick={() => setSelectedId(g._id)}
                  >
                    <strong>{g.name}</strong>
                    <span className="muted">{g.members.join(', ')}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form className="form" onSubmit={handleCreateGroup}>
            <h3>Create group</h3>
            <label>
              Name
              <input
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Goa trip"
                required
              />
            </label>
            <label>
              Members (comma-separated)
              <input
                value={membersText}
                onChange={(e) => setMembersText(e.target.value)}
                placeholder="Asha, Ravi, Meera"
                required
              />
            </label>
            <button type="submit">Create</button>
          </form>
        </div>

        <div className="card">
          {!detail ? (
            <p className="muted">Select a group to add expenses and see balances.</p>
          ) : (
            <>
              <h2>{detail.group.name}</h2>
              <p className="muted">Members: {detail.group.members.join(', ')}</p>

              <form className="form" onSubmit={handleAddExpense}>
                <h3>Add expense</h3>
                <label>
                  Description
                  <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Dinner"
                    required
                  />
                </label>
                <label>
                  Amount (₹)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Paid by
                  <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
                    {detail.group.members.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </label>
                <button type="submit">Add expense</button>
              </form>

              <h3>Expenses</h3>
              {detail.group.expenses.length === 0 ? (
                <p className="muted">No expenses yet.</p>
              ) : (
                <ul className="list plain">
                  {detail.group.expenses
                    .slice()
                    .reverse()
                    .map((ex) => (
                      <li key={ex._id} className="expense">
                        <div>
                          <strong>{ex.description}</strong>
                          <span className="muted"> paid by {ex.paidBy}</span>
                        </div>
                        <span>{money(ex.amount)}</span>
                      </li>
                    ))}
                </ul>
              )}

              <h3>Balances</h3>
              <ul className="list plain">
                {Object.entries(detail.balances).map(([name, value]) => (
                  <li key={name} className="expense">
                    <span>{name}</span>
                    <span className={value >= 0 ? 'pos' : 'neg'}>
                      {value >= 0 ? `is owed ${money(value)}` : `owes ${money(Math.abs(value))}`}
                    </span>
                  </li>
                ))}
              </ul>

              <h3>Settle up</h3>
              {detail.settlements.length === 0 ? (
                <p className="muted">All settled.</p>
              ) : (
                <ul className="list plain">
                  {detail.settlements.map((s, idx) => (
                    <li key={`${s.from}-${s.to}-${idx}`} className="expense">
                      <span>
                        <strong>{s.from}</strong> → <strong>{s.to}</strong>
                      </span>
                      <span>{money(s.amount)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
