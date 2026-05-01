import { useMemo, useState } from 'react'

import { TYPE_COLORS } from './colors'
import { HealthOntologyGraph } from './HealthOntologyGraph'
import { Tooltip } from './Tooltip'
import type { GraphPoint, NodeType } from './types'
import { useGraphData } from './useGraphData'

const GRAPH_DATA_URL = '/data/health-ontology-demo.json'

export function HealthOntologyDemo() {
  const { data, error } = useGraphData(GRAPH_DATA_URL)
  const [stats, setStats] = useState({ points: 0, links: 0 })
  const [selected, setSelected] = useState<GraphPoint | null>(null)

  const nodeTypes = useMemo(() => (data ? uniqueNodeTypes(data.points) : []), [data])

  return (
    <div className="app">
      <header className="demo-header">
        <div>
          <h1>Health Ontology Demo</h1>
          <p className="subtitle">Anonymized clinical coding map rendered with Cosmograph.</p>
        </div>

        <div className="legend">
          {nodeTypes.map((type) => (
            <div key={type} className="legend-item">
              <span className="legend-dot" style={{ background: TYPE_COLORS[type] }} />
              {type}
            </div>
          ))}
        </div>

        <div className="stats">
          {stats.points.toLocaleString()} points · {stats.links.toLocaleString()} links
        </div>
      </header>

      <main className="canvas-container">
        {error && <div className="loading">Error loading data: {error}</div>}
        {!data && !error && <div className="loading">Loading health ontology data…</div>}
        {data && (
          <HealthOntologyGraph
            points={data.points}
            links={data.links}
            hasSelection={selected !== null}
            onSelect={setSelected}
            onStats={setStats}
          />
        )}
        {selected && <Tooltip point={selected} onClose={() => setSelected(null)} />}
      </main>
    </div>
  )
}

function uniqueNodeTypes(points: readonly GraphPoint[]): NodeType[] {
  const set = new Set<NodeType>()
  for (const point of points) set.add(point.type)
  return [...set]
}
