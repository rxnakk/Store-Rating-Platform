import {useState} from 'react';
export const initials=n=>(n||'User').split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();
export function Avatar({name,large=false}){return <span className={large?'avatar avatar-lg':'avatar'}>{initials(name)}</span>}
export function RoleBadge({role}){return <span className={`role role-${role?.toLowerCase()}`}>{role?.replace('_',' ')}</span>}
export function StarRating({value=0,onChange,readonly=false}){const [hover,setHover]=useState(0);return <div className="stars" onMouseLeave={()=>setHover(0)}>{[1,2,3,4,5].map(n=><button type="button" disabled={readonly} aria-label={`${n} stars`} className={(hover||value)>=n?'selected':''} onMouseEnter={()=>!readonly&&setHover(n)} onClick={()=>onChange?.(n)}>★</button>)}</div>}
export function RatingBadge({value}){return <span className="rating-badge"><b>★</b> {Number(value||0).toFixed(1)}</span>}
export function StatCard({label,value,detail,icon,tone=''}){return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></div>}
export function SearchBar({value,onChange,placeholder='Search'}){return <div className="search"><span>⌕</span><input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></div>}
export function EmptyState({title,text,action}){return <div className="empty"><div className="empty-art">○</div><h3>{title}</h3><p>{text}</p>{action}</div>}
export function Skeleton({count=3}){return <div className="skeleton-list">{Array.from({length:count},(_,i)=><div className="skeleton" key={i}/>)}</div>}
export function Toast({message,type='success',onClose}){if(!message)return null;return <div className={`toast toast-${type}`}><b>{type==='success'?'✓':'!'}</b>{message}<button onClick={onClose}>×</button></div>}
