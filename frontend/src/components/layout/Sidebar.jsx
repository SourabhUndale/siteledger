import { Building2, ChevronDown, MoreHorizontal, Settings, ShieldCheck, X } from 'lucide-react'
import { navItems } from '../../app/navigation'

export default function Sidebar({ user, onLogout, showSettings, open, page, projectName, expenseCount, onNavigate, onClose }) {
  return <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark"><Building2 size={22}/></div>
        <div><div className="brand-name">siteledger<span>.</span></div><div className="brand-sub">CONSTRUCTION FINANCE</div></div>
        <button className="icon-btn mobile-close" onClick={() => onClose()}><X size={18}/></button>
      </div>
      <div className="workspace-label">WORKSPACE</div>
      <button className="project-switcher">
        <div className="project-avatar"><Building2 size={17}/></div>
        <div className="project-switch-text"><strong>{projectName}</strong><small>Current project</small></div>
        <ChevronDown size={16}/>
      </button>
      <div className="nav-label">MENU</div>
      <nav className="nav-list">
        {navItems.map(item => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => { onNavigate(item.id); onClose() }}>
          <item.icon size={18}/><span>{item.label}</span>{item.id === 'expenses' && <span className="nav-count">{expenseCount}</span>}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="storage-card">
          <div className="storage-icon"><ShieldCheck size={17}/></div>
          <strong>Stored on the server</strong>
          <p>Your project records are saved to your account.</p>
        </div>
        {showSettings && <button className="nav-item" onClick={() => onNavigate('settings')}><Settings size={18}/><span>Project settings</span></button>}
        <div className="user-profile">
          <div className="user-avatar">{user.name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase()}</div><div className="user-info"><strong>{user.name}</strong><small>{user.role === 'admin' ? 'Administrator' : 'Manager'}</small></div><button className="profile-menu" title="Sign out" aria-label="Sign out" onClick={onLogout}><MoreHorizontal size={18}/></button>
        </div>
      </div>
    </aside>
}
