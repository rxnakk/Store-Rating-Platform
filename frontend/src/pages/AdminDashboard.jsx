import { useEffect, useMemo, useState } from 'react';
import { getAdminOverview } from '../api/admin';
import { Avatar, EmptyState, RatingBadge, RoleBadge, SearchBar, Skeleton, StatCard } from '../components/UI';
import { Header } from './Pages';

const display = (value, fallback = '—') => value === null || value === undefined || value === '' ? fallback : value;
const formatDate = value => value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

const searchable = {
  Users: row => `${row.id} ${row.name} ${row.email} ${row.address} ${row.role}`,
  Stores: row => `${row.id} ${row.name} ${row.email} ${row.address} ${row.users?.name} ${row.users?.email}`,
  Ratings: row => `${row.users?.name} ${row.users?.email} ${row.stores?.name} ${row.rating}`,
};

export default function AdminDashboard() {
  const [data, setData] = useState({ users: [], stores: [], ratings: [] });
  const [tab, setTab] = useState('Users');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const loadOverview = async () => {
      try {
        setStatus('loading');
        setData(await getAdminOverview());
        setStatus('ready');
      } catch {
        setStatus('error');
      }
    };
    loadOverview();
  }, []);

  const rows = data[tab.toLowerCase()];
  const filteredRows = useMemo(() => rows.filter(row => searchable[tab](row).toLowerCase().includes(query.toLowerCase())), [rows, tab, query]);

  return <>
    <Header kicker="ADMIN CONSOLE" title="Admin dashboard" sub="Monitor users, stores, and customer feedback from one place." />
    <div className="stats">
      <StatCard label="Total users" value={data.users.length} detail="Registered accounts" icon="♙" />
      <StatCard label="Total stores" value={data.stores.length} detail="Store listings" icon="□" tone="cyan" />
      <StatCard label="Total ratings" value={data.ratings.length} detail="Customer feedback" icon="★" tone="violet" />
    </div>
    <section className="panel table-panel">
      <div className="section-heading"><div><h2>Platform data</h2><p>Search across the live API records.</p></div><SearchBar value={query} onChange={setQuery} placeholder={`Search ${tab.toLowerCase()}`} /></div>
      <div className="tabs">{['Users', 'Stores', 'Ratings'].map(item => <button type="button" className={tab === item ? 'active' : ''} onClick={() => { setTab(item); setQuery(''); }} key={item}>{item} <span>{data[item.toLowerCase()].length}</span></button>)}</div>
      {status === 'loading' && <Skeleton count={4} />}
      {status === 'error' && <EmptyState title="Unable to load admin data" text="The platform data could not be loaded. Try refreshing the page." />}
      {status === 'ready' && !filteredRows.length && <EmptyState title="No matching records" text={query ? 'Try a different search term.' : 'There are no records in this section yet.'} />}
      {status === 'ready' && filteredRows.length > 0 && <div className="table-scroll"><table><thead><TableHead tab={tab} /></thead><tbody>{filteredRows.map(row => <TableRow key={row.id ?? `${row.users?.id}-${row.stores?.id}`} tab={tab} row={row} />)}</tbody></table></div>}
    </section>
  </>;
}

function TableHead({ tab }) {
  if (tab === 'Users') return <tr><th>ID</th><th>Name</th><th>Email</th><th>Address</th><th>Role</th><th>Created date</th></tr>;
  if (tab === 'Stores') return <tr><th>ID</th><th>Name</th><th>Email</th><th>Address</th><th>Owner</th><th>Rating count</th></tr>;
  return <tr><th>User</th><th>Store</th><th>Rating</th><th>Created date</th></tr>;
}

function TableRow({ tab, row }) {
  if (tab === 'Users') return <tr><td>{row.id}</td><td><div className="cell-user"><Avatar name={row.name} /><span><b>{display(row.name)}</b></span></div></td><td>{display(row.email)}</td><td>{display(row.address)}</td><td><RoleBadge role={row.role} /></td><td>{formatDate(row.created_at)}</td></tr>;
  if (tab === 'Stores') return <tr><td>{row.id}</td><td><b>{display(row.name)}</b></td><td>{display(row.email)}</td><td>{display(row.address)}</td><td>{display(row.users?.name)}</td><td>{row._count?.ratings ?? 0}</td></tr>;
  return <tr><td><div className="cell-user"><Avatar name={row.users?.name} /><span><b>{display(row.users?.name)}</b><small>{display(row.users?.email)}</small></span></div></td><td>{display(row.stores?.name)}</td><td><RatingBadge value={row.rating} /></td><td>{formatDate(row.created_at)}</td></tr>;
}
