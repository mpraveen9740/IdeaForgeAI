import { useRef } from 'react'
import { Download, Workflow } from 'lucide-react'
import type { ArchitectureComponent, SystemArchitectureData } from '../../types/developmentBlueprint'

const laneLabels = ['What you see', 'What the app does', 'Where info is saved', 'Other tools']
const simpleCategoryLabels: Record<ArchitectureComponent['category'], string> = {
  frontend: 'Screen',
  backend: 'App logic',
  database: 'Saved information',
  'external-service': 'Connected tool',
  infrastructure: 'Hosting',
}
const laneByCategory: Record<ArchitectureComponent['category'], number> = {
  frontend: 0,
  backend: 1,
  database: 2,
  'external-service': 3,
  infrastructure: 3,
}
const laneWidth = 250
const laneGap = 25
const nodeWidth = 210
const nodeHeight = 84
const nodeStep = 116
const laneX = (lane: number) => 12 + lane * (laneWidth + laneGap)

function shorten(value: string, maximum: number): string {
  return value.length > maximum ? `${value.slice(0, maximum - 1)}…` : value
}

export default function ArchitectureViewer({ architecture }: { architecture: SystemArchitectureData }) {
  const diagramRef = useRef<SVGSVGElement>(null)
  const laneCounts = laneLabels.map((_, lane) =>
    architecture.components.filter((component) => laneByCategory[component.category] === lane).length,
  )
  const positions = new Map(architecture.components.map((component) => {
    const lane = laneByCategory[component.category]
    const earlierInLane = architecture.components
      .slice(0, architecture.components.indexOf(component))
      .filter((item) => laneByCategory[item.category] === lane).length
    return [component.name, {
      lane,
      x: laneX(lane) + 18,
      y: 62 + earlierInLane * nodeStep,
    }]
  }))
  const height = Math.max(...laneCounts) * nodeStep + 78

  function downloadDiagram() {
    if (!diagramRef.current) return
    const source = new XMLSerializer().serializeToString(diagramRef.current)
    const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'project-architecture.svg'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <section className="blueprint-section blueprint-architecture" id="architecture" aria-labelledby="blueprint-architecture-title">
      <div className="blueprint-section-heading">
        <Workflow aria-hidden="true" />
        <div><span>Simple visual guide</span><h2 id="blueprint-architecture-title">How it works</h2></div>
        <button className="blueprint-diagram-download" onClick={downloadDiagram} type="button">
          <Download aria-hidden="true" /> Download SVG
        </button>
      </div>
      <p className="blueprint-section-intro">Each box is one part of your app. Follow the arrows to see how information moves.</p>
      <div className="blueprint-diagram-scroll">
        <svg
          aria-label="Project architecture diagram showing component connections"
          className="blueprint-architecture-diagram"
          ref={diagramRef}
          role="img"
          viewBox={`0 0 1112 ${height}`}
          xmlns="http://www.w3.org/2000/svg"
        >
          <title>Project component architecture</title>
          <defs>
            <marker id="blueprint-architecture-arrow" markerHeight="8" markerWidth="8" orient="auto" refX="6" refY="4">
              <path d="M0,0 L8,4 L0,8 z" />
            </marker>
          </defs>
          {laneLabels.map((label, lane) => (
            <g key={label}>
              <rect
                className={`blueprint-lane blueprint-lane-${lane}`}
                height={height - 12}
                rx="14"
                width={laneWidth}
                x={laneX(lane)}
                y="6"
              />
              <text className="blueprint-lane-title" x={laneX(lane) + 15} y="34">{label}</text>
            </g>
          ))}
          {architecture.connections.map((connection, index) => {
            const from = positions.get(connection.from)
            const to = positions.get(connection.to)
            if (!from || !to) return null
            const sameLane = from.lane === to.lane
            const startX = sameLane
              ? from.x + nodeWidth
              : from.lane < to.lane ? from.x + nodeWidth : from.x
            const endX = sameLane
              ? to.x + nodeWidth
              : from.lane < to.lane ? to.x : to.x + nodeWidth
            const startY = from.y + nodeHeight / 2
            const endY = to.y + nodeHeight / 2
            const bend = sameLane
              ? laneX(from.lane) + laneWidth - 4
              : Math.round((startX + endX) / 2)
            return (
              <path
                className="blueprint-connection"
                d={`M ${startX} ${startY} C ${bend} ${startY}, ${bend} ${endY}, ${endX} ${endY}`}
                key={`${connection.from}-${connection.to}-${index}`}
                markerEnd="url(#blueprint-architecture-arrow)"
              >
                <title>{`${connection.from} to ${connection.to}: ${connection.label}`}</title>
              </path>
            )
          })}
          {architecture.components.map((component) => {
            const position = positions.get(component.name)
            if (!position) return null
            return (
              <g className={`blueprint-node blueprint-node-${position.lane}`} key={component.name}>
                <title>{`${component.name}: ${component.responsibility}`}</title>
                <rect height={nodeHeight} rx="12" width={nodeWidth} x={position.x} y={position.y} />
                <text className="blueprint-node-category" x={position.x + 12} y={position.y + 19}>
                  {simpleCategoryLabels[component.category]}
                </text>
                <text className="blueprint-node-name" x={position.x + 12} y={position.y + 41}>
                  {shorten(component.name, 24)}
                </text>
                <text className="blueprint-node-tech" x={position.x + 12} y={position.y + 64}>
                  {shorten(component.responsibility, 29)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <details className="blueprint-data-flow">
        <summary>Show the steps and explain the terms</summary>
        <ol>{architecture.data_flow.map((step, index) => <li key={`${index}-${step}`}>{step}</li>)}</ol>
        <ul className="blueprint-glossary">
          <li><strong>Screen:</strong> what a person uses to interact with the app.</li>
          <li><strong>App logic:</strong> the rules that process an action.</li>
          <li><strong>Saved information:</strong> data the app keeps for later.</li>
          <li><strong>Connected tool:</strong> another service the app may use.</li>
        </ul>
      </details>
    </section>
  )
}
