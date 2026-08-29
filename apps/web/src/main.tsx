import { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  Activity, AlertTriangle, ArrowUpRight, BadgeCheck, Bell, Box, ChevronDown,
  ClipboardCheck, Command, Download, Droplets, FileCheck2, Grid2X2, Hexagon,
  Leaf, MapPin, Menu, MoreHorizontal, Plus, ScanLine, Search, Settings,
  ShieldCheck, Sparkles, Sprout, Users, X
} from 'lucide-react'
import './styles.css'

type Page = 'overview' | 'hives' | 'batches' | 'verification' | 'insights' | 'audit'

const queryClient = new QueryClient()
const nav: { key: Page; label: string; icon: typeof Grid2X2 }[] = [
  { key: 'overview', label: 'Overview', icon: Grid2X2 },
  { key: 'hives', label: 'My Hives', icon: Hexagon },
  { key: 'batches', label: 'Honey Batches', icon: Box },
  { key: 'verification', label: 'QR Verification', icon: ScanLine },
  { key: 'insights', label: 'AI Insights', icon: Sparkles },
  { key: 'audit', label: 'Audit Trail', icon: ClipboardCheck },
]

const batches = [
  { id: 'HC-2026-048', name: 'Wildflower Reserve', volume: '42 kg', score: 98, status: 'Verified', date: '18 Aug 2026', tone: 'good' },
  { id: 'HC-2026-047', name: 'Himalayan Forest', volume: '28 kg', score: 96, status: 'Verified', date: '12 Aug 2026', tone: 'good' },
  { id: 'HC-2026-046', name: 'Mustard Blossom', volume: '36 kg', score: 62, status: 'Review needed', date: '05 Aug 2026', tone: 'warning' },
]

function App() {
  const [page, setPage] = useState<Page>('overview')
  const [drawer, setDrawer] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [query, setQuery] = useState('')
  const [verified, setVerified] = useState(false)
  const title = nav.find(n => n.key === page)?.label ?? 'Overview'
  const visibleBatches = useMemo(() => batches.filter(b => `${b.id}${b.name}`.toLowerCase().includes(query.toLowerCase())), [query])

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const navigate = (key: Page) => { setPage(key); setDrawer(false) }

  return <div className="app-shell">
    <aside className={`sidebar ${drawer ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Hexagon size={22}/><span>H</span></div><span>honeychain</span></div>
      <div className="workspace"><span>WORKSPACE</span><button className="farm-select">Sanjay's Apiary <ChevronDown size={15}/></button></div>
      <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.key} className={page === item.key ? 'active' : ''} onClick={() => navigate(item.key)}><Icon size={19}/>{item.label}{item.key === 'insights' && <i>2</i>}</button> })}</nav>
      <div className="sidebar-bottom"><button><Settings size={19}/>Settings</button><div className="user-card"><div className="avatar">SS</div><div><strong>Sanjay Sharma</strong><small>Verified farmer</small></div><MoreHorizontal size={17}/></div></div>
    </aside>
    {drawer && <button className="scrim" aria-label="Close menu" onClick={() => setDrawer(false)} />}
    <main>
      <header><div className="mobile-brand"><button onClick={() => setDrawer(true)}><Menu/></button><b>honeychain</b></div><div className="crumb"><span>Workspace</span><b>/</b><strong>{title}</strong></div><div className="header-actions"><button className="icon-button" onClick={() => notify('You are all caught up!')}><Bell size={20}/><em/></button><div className="profile"><div className="avatar">SS</div><ChevronDown size={16}/></div></div></header>
      <section className="content">
        {page === 'overview' && <Overview onCreate={() => setCreateOpen(true)} onNavigate={navigate} />}
        {page === 'hives' && <Hives onCreate={() => setCreateOpen(true)} />}
        {page === 'batches' && <Batches list={visibleBatches} query={query} setQuery={setQuery} onCreate={() => setCreateOpen(true)} />}
        {page === 'verification' && <Verification verified={verified} setVerified={setVerified} />}
        {page === 'insights' && <Insights />}
        {page === 'audit' && <Audit />}
      </section>
    </main>
    {createOpen && <CreateBatch close={() => setCreateOpen(false)} done={() => { setCreateOpen(false); notify('Batch HC-2026-049 created and queued for verification.') }} />}
    {toast && <div className="toast"><BadgeCheck size={19}/>{toast}</div>}
  </div>
}

function Overview({ onCreate, onNavigate }: { onCreate: () => void; onNavigate: (p: Page) => void }) {
  return <>
    <div className="welcome-row"><div><p className="eyebrow">THURSDAY, 27 AUGUST 2026</p><h1>Good morning, Sanjay <span>👋</span></h1><p className="subtle">Here’s how your apiary is performing today.</p></div><button className="primary" onClick={onCreate}><Plus size={18}/>Create batch</button></div>
    <section className="metrics">
      <Metric icon={<Hexagon/>} label="Active hives" value="24" detail="2 added this month" accent="yellow" />
      <Metric icon={<Box/>} label="Honey produced" value="1,248" unit="kg this season" detail="↑ 12.5% from last season" accent="gold" />
      <Metric icon={<ShieldCheck/>} label="Traceability score" value="98" unit="/100" detail="Excellent · Top 5%" accent="green" />
      <Metric icon={<AlertTriangle/>} label="Action needed" value="02" detail="View AI recommendations" accent="rose" />
    </section>
    <section className="two-col top-gap"><div className="panel production"><div className="panel-heading"><div><h2>Honey production</h2><p>Monthly harvest volume · 2026</p></div><button className="select-button">This year <ChevronDown size={15}/></button></div><div className="chart-wrap"><div className="y-axis"><span>200</span><span>150</span><span>100</span><span>50</span><span>0</span></div><div className="bar-chart">{[68, 96, 77, 112, 89, 132, 118, 160, 185, 142, 95, 48].map((h, i) => <div className="bar-col" key={i}><div className={`bar ${i === 8 ? 'current' : ''}`} style={{ height: `${h / 2}px` }}>{i === 8 && <span>184 kg</span>}</div><small>{['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i]}</small></div>)}</div></div><div className="chart-footer"><span><i className="dot yellow"/>This year</span><b>1,248 kg <small>total</small></b></div></div>
      <div className="panel hive-health"><div className="panel-heading"><div><h2>Hive health</h2><p>Live sensor overview</p></div><button className="round-more"><MoreHorizontal size={20}/></button></div><div className="health-score"><div className="gauge"><div><b>92</b><small>HEALTH SCORE</small></div></div><div><h3>All systems healthy</h3><p>22 of 24 hives are optimal</p><button className="text-button" onClick={() => onNavigate('hives')}>View hive details <ArrowUpRight size={15}/></button></div></div><div className="sensor-grid"><Sensor icon={<Activity/>} label="Temperature" value="34.8°" status="Optimal"/><Sensor icon={<Droplets/>} label="Humidity" value="61%" status="Optimal"/><Sensor icon={<Sprout/>} label="Bee activity" value="Normal" status="Stable"/></div></div></section>
    <section className="two-col top-gap"><div className="panel"><div className="panel-heading"><div><h2>Recent batches</h2><p>Your latest harvest records</p></div><button className="text-button" onClick={() => onNavigate('batches')}>View all <ArrowUpRight size={15}/></button></div><BatchTable compact /></div>
    <div className="panel ai-panel"><div className="ai-icon"><Sparkles size={20}/></div><p className="eyebrow">AI INSIGHT</p><h2>Harvest window approaching</h2><p>Based on hive activity and local flowering patterns, 6 hives are likely ready for harvest in the next 5–7 days.</p><button className="light-button" onClick={() => onNavigate('insights')}>View recommendations <ArrowUpRight size={16}/></button><div className="honeycomb-decoration">⬡ ⬡<br/> ⬡ ⬡</div></div></section>
  </>
}

function Metric({ icon, label, value, unit, detail, accent }: { icon: React.ReactNode; label: string; value: string; unit?: string; detail: string; accent: string }) { return <div className={`metric ${accent}`}><div className="metric-icon">{icon}</div><p>{label}</p><div><b>{value}</b>{unit && <span>{unit}</span>}</div><small>{detail}</small></div> }
function Sensor({ icon, label, value, status }: { icon: React.ReactNode; label: string; value: string; status: string }) { return <div className="sensor"><div className="sensor-icon">{icon}</div><div><small>{label}</small><b>{value}</b><span><i/> {status}</span></div></div> }
function BatchTable({ compact = false }: { compact?: boolean }) { return <div className="batch-table"><div className="table-head"><span>Batch</span><span>Harvested</span><span>Traceability</span>{!compact && <span>Actions</span>}</div>{batches.map(batch => <div className="table-row" key={batch.id}><div><b>{batch.id}</b><small>{batch.name}</small></div><div><b>{batch.volume}</b><small>{batch.date}</small></div><div><span className={`pill ${batch.tone}`}><i/>{batch.status}</span></div>{!compact && <button className="icon-button"><MoreHorizontal size={18}/></button>}</div>)}</div> }
function Hives({ onCreate }: { onCreate: () => void }) { const hives = ['H-001 · North field','H-002 · Mango grove','H-003 · Wildflower edge','H-004 · Neem garden']; return <PageIntro title="Hive management" subtitle="Monitor the health and activity of your connected hives." action="Add hive" onAction={onCreate}><div className="hive-cards">{hives.map((h,i) => <article className="hive-card" key={h}><div className="hive-top"><div className="hex-icon"><Hexagon/></div><span className="pill good"><i/>Healthy</span></div><h3>{h}</h3><p><MapPin size={14}/> Uttarakhand, India</p><div className="hive-reading"><span>Temperature <b>{34 + i/2}°C</b></span><span>Humidity <b>{58+i}%</b></span></div><button>View hive <ArrowUpRight size={15}/></button></article>)}</div></PageIntro> }
function Batches({ list, query, setQuery, onCreate }: { list: typeof batches; query: string; setQuery: (v: string) => void; onCreate: () => void }) { return <PageIntro title="Honey batches" subtitle="Every harvest, cryptographically traceable from hive to shelf." action="Create batch" onAction={onCreate}><div className="panel list-panel"><div className="list-tools"><div className="search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search batch ID or floral source"/></div><button className="select-button">All status <ChevronDown size={15}/></button></div>{list.length ? <BatchTable /> : <div className="empty"><Search size={25}/><h3>No batches found</h3><p>Try a different batch ID or floral source.</p></div>}</div></PageIntro> }
function Verification({ verified, setVerified }: { verified: boolean; setVerified: (v: boolean) => void }) { return <PageIntro title="QR verification" subtitle="Instantly confirm a batch’s origin and blockchain proof."><div className="verify-layout"><div className="panel scanner"><div className="scanner-grid"><ScanLine size={60}/></div><h2>Scan a HoneyChain QR</h2><p>Point your camera at a batch QR code, or enter the batch reference below.</p><div className="verify-input"><input placeholder="e.g. HC-2026-048"/><button className="primary" onClick={() => setVerified(true)}>Verify</button></div></div>{verified && <div className="panel authentic"><BadgeCheck size={42}/><p className="eyebrow">BLOCKCHAIN VERIFIED</p><h2>Authentic honey</h2><p>Wildflower Reserve · HC-2026-048</p><div className="proof-row"><span>Farmer</span><b>Sanjay Sharma</b><span>Harvest date</span><b>18 August 2026</b><span>Risk score</span><b className="safe">2 / 100 · Low</b></div><button className="text-button">View full provenance <ArrowUpRight size={15}/></button></div>}</div></PageIntro> }
function Insights() { return <PageIntro title="AI insights" subtitle="Recommendations generated from your hive and production data."><div className="insight-list">{[['Harvest opportunity','6 hives show peak activity and weight gain. Plan harvest within 5–7 days.','High priority'],['Production forecast','Expected September yield: 162–180 kg, 14% above your average.','Forecast'],['Inspection reminder','Batch HC-2026-046 has not yet received an inspector record.','Action needed']].map(([title,text,tag], i)=><div className="insight-card" key={title}><div className={`insight-symbol i${i}`}><Sparkles/></div><div><span className={`pill ${i===2?'warning':'good'}`}><i/>{tag}</span><h2>{title}</h2><p>{text}</p><button className="text-button">Explore recommendation <ArrowUpRight size={15}/></button></div></div>)}</div></PageIntro> }
function Audit() { return <PageIntro title="Audit trail" subtitle="An immutable timeline of all activity across your records."><div className="panel timeline">{[['Today, 10:42','Batch HC-2026-048 verified by consumer scan','Verification'],['18 Aug, 14:18','Wildflower Reserve batch recorded on blockchain','Blockchain'],['18 Aug, 13:52','Inspection certificate uploaded by R. Kumar','Inspection'],['17 Aug, 08:03','Hive H-014 sent sensor health update','IoT']].map(([date,event,type],i)=><div className="timeline-item" key={event}><div className="time-dot"><FileCheck2 size={16}/></div><div><small>{date}</small><h3>{event}</h3><span className="pill good"><i/>{type}</span></div></div>)}</div></PageIntro> }
function PageIntro({ title, subtitle, action, onAction, children }: { title: string; subtitle: string; action?: string; onAction?: () => void; children: React.ReactNode }) { return <><div className="welcome-row page-intro"><div><p className="eyebrow">HONEYCHAIN · FARMER PORTAL</p><h1>{title}</h1><p className="subtle">{subtitle}</p></div>{action && <button className="primary" onClick={onAction}><Plus size={18}/>{action}</button>}</div>{children}</> }
function CreateBatch({ close, done }: { close: () => void; done: () => void }) { return <div className="modal-backdrop"><form className="modal" onSubmit={e=>{e.preventDefault();done()}}><button type="button" className="close" onClick={close}><X/></button><div className="modal-icon"><Box/></div><h2>Create honey batch</h2><p>Record a new harvest and begin its immutable traceability record.</p><label>Floral source<input required placeholder="e.g. Wildflower Reserve"/></label><div className="form-grid"><label>Quantity (kg)<input required type="number" min="1" placeholder="42"/></label><label>Source hive<select defaultValue=""><option value="" disabled>Select hive</option><option>H-014 · North field</option><option>H-017 · Wildflower edge</option></select></label></div><label>Harvest date<input type="date" required defaultValue="2026-08-27"/></label><div className="modal-actions"><button type="button" className="secondary" onClick={close}>Cancel</button><button className="primary">Create &amp; generate QR</button></div></form></div> }

createRoot(document.getElementById('root')!).render(<QueryClientProvider client={queryClient}><App /></QueryClientProvider>)
