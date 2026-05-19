import { useState, useRef } from 'react'
import './App.css'

/* ── SVG Icons (inline, matching quillon.io stroke style) ── */
const Icons = {
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  brand: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="9" y1="3" x2="9" y2="21" />
    </svg>
  ),
  grid: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </svg>
  ),
  upload: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  rocket: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  ),
  file: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  palette: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r="0.5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
    </svg>
  ),
}

function App() {
  const [tab, setTab] = useState('brand')

  // Brand
  const [vendorName, setVendorName] = useState('Infor')
  const [hubName, setHubName] = useState('Food & Beverage Hub')
  const [primaryColor, setPrimaryColor] = useState('#e0532f')

  // Taxonomy
  const [products, setProducts] = useState(['CloudSuite F&B', 'MES', 'PLM'])
  const [productInput, setProductInput] = useState('')
  const [sectors, setSectors] = useState(['Bakery', 'Dairy', 'Meat'])
  const [sectorInput, setSectorInput] = useState('')

  // Uploads
  const [files, setFiles] = useState([])
  const fileRef = useRef(null)

  // Build
  const [building, setBuilding] = useState(false)
  const [logs, setLogs] = useState([])
  const [done, setDone] = useState(false)

  const addTag = (list, setList, input, setInput) => (e) => {
    if (e.key === 'Enter' && input.trim()) {
      e.preventDefault()
      if (!list.includes(input.trim())) setList([...list, input.trim()])
      setInput('')
    }
  }

  const handleFiles = (e) => {
    if (e.target.files) setFiles([...files, ...Array.from(e.target.files)])
  }

  const build = async () => {
    setBuilding(true)
    setDone(false)
    setLogs([])
    const log = (m) => setLogs((p) => [...p, `[${new Date().toLocaleTimeString()}] ${m}`])

    log('Initializing Quillon Engine build…')
    const fd = new FormData()
    fd.append('vendorName', vendorName)
    fd.append('hubName', hubName)
    fd.append('primaryColor', primaryColor)
    fd.append('products', JSON.stringify(products))
    fd.append('sectors', JSON.stringify(sectors))
    files.forEach((f) => fd.append('files', f))

    try {
      log('Uploading configuration and documents…')
      const res = await fetch('http://localhost:3005/api/generate', { method: 'POST', body: fd })
      if (!res.ok) throw new Error('Backend returned an error')
      log('Packaging Hub deployment bundle…')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      Object.assign(document.createElement('a'), {
        href: url,
        download: `${vendorName.toLowerCase().replace(/[^a-z0-9]/g, '')}-intel-hub.zip`,
      }).click()
      URL.revokeObjectURL(url)
      log('Build complete — download started.')
      setDone(true)
    } catch (err) {
      log(`Error: ${err.message}`)
    } finally {
      setBuilding(false)
    }
  }

  return (
    <div className="app-layout">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">{Icons.check}</div>
          <span className="brand-name">Quillon</span>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-label">Configure</div>

          <div className={`nav-link ${tab === 'brand' ? 'active' : ''}`} onClick={() => setTab('brand')}>
            {Icons.brand}
            <span>Overview & Brand</span>
          </div>
          <div className={`nav-link ${tab === 'taxonomy' ? 'active' : ''}`} onClick={() => setTab('taxonomy')}>
            {Icons.grid}
            <span>Taxonomy Matrix</span>
          </div>
          <div className={`nav-link ${tab === 'knowledge' ? 'active' : ''}`} onClick={() => setTab('knowledge')}>
            {Icons.upload}
            <span>Knowledge Base</span>
          </div>

          <div className="nav-label">Ship</div>

          <div className={`nav-link ${tab === 'deploy' ? 'active' : ''}`} onClick={() => setTab('deploy')}>
            {Icons.rocket}
            <span>Build & Deploy</span>
          </div>
        </nav>

        <div className="sidebar-footer">
          Project: <strong>{hubName || 'Untitled'}</strong>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="main">
        <div className="topbar">
          <div className="topbar-left">
            Projects / <span>{vendorName}</span>
          </div>
          <div className="topbar-actions">
            <button className="btn btn-outline" onClick={() => setTab('deploy')}>View logs</button>
            <button className="btn btn-primary" onClick={() => { setTab('deploy'); build() }}>Deploy Hub →</button>
          </div>
        </div>

        <div className="page">

          {/* ── Brand Tab ── */}
          {tab === 'brand' && (
            <>
              <h1 className="page-title">Brand Overview</h1>
              <p className="page-desc">Configure the foundational identity of this Intelligence Hub.</p>

              <div className="card">
                <div className="card-header">
                  <div className="card-icon">{Icons.brand}</div>
                  <div className="card-header-text">
                    <h3>General Information</h3>
                    <p>The vendor name is used internally. The hub title is visible to end users.</p>
                  </div>
                </div>
                <div className="field">
                  <label>Company / Vendor Name</label>
                  <input type="text" value={vendorName} onChange={(e) => setVendorName(e.target.value)} placeholder="e.g. Infor, ServiceNow" />
                </div>
                <div className="field">
                  <label>Hub Title</label>
                  <input type="text" value={hubName} onChange={(e) => setHubName(e.target.value)} placeholder="e.g. Food & Beverage Intel Hub" />
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-icon">{Icons.palette}</div>
                  <div className="card-header-text">
                    <h3>Theming</h3>
                    <p>Customize the look and feel of the deployed Intelligence Hub.</p>
                  </div>
                </div>
                <div className="field">
                  <label>Primary Brand Color</label>
                  <div className="color-row">
                    <input type="color" className="color-swatch" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} />
                    <span className="color-hex">{primaryColor}</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ── Taxonomy Tab ── */}
          {tab === 'taxonomy' && (
            <>
              <h1 className="page-title">Taxonomy Matrix</h1>
              <p className="page-desc">Define your products and the specific industries they are sold into. The AI generates unique intelligence for every combination.</p>

              <div className="card">
                <div className="card-header">
                  <div className="card-icon">{Icons.grid}</div>
                  <div className="card-header-text">
                    <h3>Products</h3>
                    <p>These become the top-level dropdown in the deployed Hub.</p>
                  </div>
                </div>
                <div className="field">
                  <div className="tags-box">
                    {products.map((p) => (
                      <div key={p} className="tag">{p}<button onClick={() => setProducts(products.filter((x) => x !== p))}>×</button></div>
                    ))}
                    <input type="text" value={productInput} onChange={(e) => setProductInput(e.target.value)} onKeyDown={addTag(products, setProducts, productInput, setProductInput)} placeholder="Press Enter to add…" />
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-icon">{Icons.grid}</div>
                  <div className="card-header-text">
                    <h3>Sectors / Verticals</h3>
                    <p>The industries that products are mapped against.</p>
                  </div>
                </div>
                <div className="field">
                  <div className="tags-box">
                    {sectors.map((s) => (
                      <div key={s} className="tag">{s}<button onClick={() => setSectors(sectors.filter((x) => x !== s))}>×</button></div>
                    ))}
                    <input type="text" value={sectorInput} onChange={(e) => setSectorInput(e.target.value)} onKeyDown={addTag(sectors, setSectors, sectorInput, setSectorInput)} placeholder="Press Enter to add…" />
                  </div>
                </div>

                <div className="info-strip">
                  <strong>{products.length}</strong> products × <strong>{sectors.length}</strong> sectors = <span className="highlight">{products.length * sectors.length}</span> intelligence profiles
                </div>
              </div>
            </>
          )}

          {/* ── Knowledge Tab ── */}
          {tab === 'knowledge' && (
            <>
              <h1 className="page-title">Knowledge Base</h1>
              <p className="page-desc">Upload source documents. Gemini will read and synthesize the content into structured intelligence matrices.</p>

              <div className="card">
                <div className="card-header">
                  <div className="card-icon">{Icons.file}</div>
                  <div className="card-header-text">
                    <h3>Source Documents</h3>
                    <p>Battle cards, product sheets, case studies — PDF, DOCX, or TXT.</p>
                  </div>
                </div>

                <div className="upload-zone" onClick={() => fileRef.current.click()}>
                  <div className="upload-icon">{Icons.upload}</div>
                  <h4>Click or drag files here</h4>
                  <p>PDFs recommended · Max 20 MB per file</p>
                  <input type="file" multiple hidden ref={fileRef} onChange={handleFiles} accept=".pdf,.txt,.docx" />
                </div>

                {files.length > 0 && (
                  <div className="file-list">
                    <div className="file-list-header">Attached ({files.length})</div>
                    {files.map((f, i) => (
                      <div key={i} className="file-item">
                        <div className="file-meta">
                          {Icons.file}
                          <span>{f.name}</span>
                          <span className="file-size">{(f.size / 1024 / 1024).toFixed(2)} MB</span>
                        </div>
                        <button className="remove-btn" onClick={() => setFiles(files.filter((_, j) => j !== i))}>✕</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ── Deploy Tab ── */}
          {tab === 'deploy' && (
            <>
              <h1 className="page-title">Build & Deploy</h1>
              <p className="page-desc">Package the Intelligence Hub and download a ready-to-deploy bundle.</p>

              <div className="build-card">
                <div className="build-header">
                  <div className="build-header-text">
                    <h3>Production Build</h3>
                    <p>Triggers the AI pipeline to synthesize uploaded documents.</p>
                  </div>
                  <button className="btn btn-primary" onClick={build} disabled={building}>
                    {building ? 'Building…' : 'Start Build →'}
                  </button>
                </div>

                <div className="log-container">
                  <div className="log-toolbar">
                    <span>Build Output</span>
                    <div className="log-status">
                      <div className={`dot ${building ? 'running' : done ? 'done' : ''}`}></div>
                      <span>{building ? 'Running' : done ? 'Complete' : 'Idle'}</span>
                    </div>
                  </div>
                  <div className="log-output">
                    {logs.length === 0 && !building && !done && (
                      <div className="empty">Awaiting build trigger…</div>
                    )}
                    {logs.map((l, i) => <div key={i}>{l}</div>)}
                  </div>
                </div>
              </div>
            </>
          )}

        </div>
      </main>
    </div>
  )
}

export default App
