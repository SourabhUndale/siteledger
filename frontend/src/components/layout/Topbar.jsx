import { Bell, Menu, Search } from 'lucide-react'

export default function Topbar({ pageTitle, query, onQueryChange, mode, onToggleMode, onNotify, onMenuOpen }) {
  return <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn mobile-menu" onClick={() => onMenuOpen()}><Menu size={20}/></button>
        <div className="breadcrumb">Projects <span>/</span> <strong>{pageTitle}</strong></div>
      </div>
      <div className="topbar-actions">
        <label className="search-box"><Search size={16}/><input value={query} onChange={e => onQueryChange(e.target.value)} placeholder="Search records..."/><kbd>⌘ K</kbd></label>
        <button className="icon-btn notification-btn" onClick={() => onNotify('You are all caught up')}><Bell size={18}/><i/></button>
        <div className="top-divider"/>
        <div className="mode-control">
          <span className={mode === 'admin' ? 'mode-active' : ''}>Admin</span>
          <button className={`mode-toggle ${mode === 'client' ? 'client' : ''}`} onClick={onToggleMode} aria-label="Switch view"><span/></button>
          <span className={mode === 'client' ? 'mode-active' : ''}>Client view</span>
        </div>
      </div>
    </header>
}
