const widths = ['100%', '92%', '97%', '84%', '60%'];

export function TextLines() {
  return (
    <div className="editor-skel" aria-hidden="true">
      {widths.map((w, i) => (
        <span key={i} className="skeleton" style={{ height: 14, width: w }} />
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="dash" aria-busy="true" aria-label="Loading documents">
      <span className="skeleton" style={{ height: 32, width: 220 }} />
      <span className="skeleton" style={{ height: 14, width: 320, marginTop: 10 }} />
      <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="skeleton" style={{ height: 56, borderRadius: 10 }} />
        ))}
      </div>
    </div>
  );
}

export function DocSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading document">
      <div className="topbar">
        <span className="skeleton" style={{ height: 16, width: 200 }} />
        <span className="skeleton" style={{ height: 32, width: 180 }} />
      </div>
      <div className="page-wrap">
        <div className="page">
          <span className="skeleton" style={{ height: 36, width: '55%', marginBottom: 28 }} />
          <TextLines />
        </div>
      </div>
    </div>
  );
}
