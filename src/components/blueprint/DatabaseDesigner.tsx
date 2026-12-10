import { Database } from 'lucide-react'
import type { DatabaseDesignData } from '../../types/developmentBlueprint'

export default function DatabaseDesigner({ design }: { design: DatabaseDesignData }) {
  return (
    <section className="blueprint-section" id="database" aria-labelledby="blueprint-database-title">
      <div className="blueprint-section-heading">
        <Database aria-hidden="true" />
        <div><span>Data model</span><h2 id="blueprint-database-title">Database design</h2></div>
      </div>
      <div className="blueprint-card-grid">
        {design.tables.map((table) => (
          <article className="blueprint-subcard blueprint-table-card" key={table.name}>
            <h3>{table.name}</h3>
            <p>{table.purpose}</p>
            <div className="blueprint-table-scroll">
              <table>
                <thead><tr><th>Column</th><th>Type</th><th>Rules</th></tr></thead>
                <tbody>
                  {table.columns.map((column) => (
                    <tr key={column.name}>
                      <td>
                        <code>{column.name}</code>
                        {column.primary_key && <span className="blueprint-key-badge">PK</span>}
                        {column.foreign_key && <span className="blueprint-key-badge">FK</span>}
                      </td>
                      <td>{column.data_type}{column.nullable ? ' · nullable' : ' · required'}</td>
                      <td>
                        {[column.references, ...column.constraints].filter(Boolean).join(' · ') || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </div>
      {design.relationships.length > 0 && (
        <div className="blueprint-subcard blueprint-relationships">
          <h3>Relationships</h3>
          <ul>
            {design.relationships.map((relationship, index) => (
              <li key={`${relationship.from_table}-${relationship.to_table}-${index}`}>
                <strong>{relationship.from_table}</strong>
                <span>{relationship.relationship.replaceAll('-', ' ')}</span>
                <strong>{relationship.to_table}</strong>
                <p>{relationship.description}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
