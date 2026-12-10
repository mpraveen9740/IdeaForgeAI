import { Cable } from 'lucide-react'
import type { ApiEndpoint } from '../../types/developmentBlueprint'

export default function ApiDesigner({ endpoints }: { endpoints: ApiEndpoint[] }) {
  return (
    <section className="blueprint-section" id="api" aria-labelledby="blueprint-api-title">
      <div className="blueprint-section-heading">
        <Cable aria-hidden="true" />
        <div><span>Application contract</span><h2 id="blueprint-api-title">API design</h2></div>
      </div>
      {endpoints.length === 0 ? (
        <p className="blueprint-empty-note">No dedicated API endpoints are required for this project scope.</p>
      ) : (
        <div className="blueprint-card-grid">
          {endpoints.map((endpoint, index) => (
            <article className="blueprint-subcard" key={`${endpoint.method}-${endpoint.endpoint}-${index}`}>
              <div className="blueprint-endpoint-line">
                <span className={`blueprint-method method-${endpoint.method.toLowerCase()}`}>{endpoint.method}</span>
                <code>{endpoint.endpoint}</code>
              </div>
              <p>{endpoint.purpose}</p>
              <dl className="blueprint-definition-list">
                <div><dt>Authentication</dt><dd>{endpoint.authentication}</dd></div>
                <div><dt>Request</dt><dd>{endpoint.request_body}{endpoint.request_parameters.length > 0 ? ` · Parameters: ${endpoint.request_parameters.join(', ')}` : ''}</dd></div>
                <div><dt>Response</dt><dd>{endpoint.response_format}</dd></div>
              </dl>
              {endpoint.error_responses.length > 0 && (
                <div className="blueprint-api-errors">
                  <strong>Error responses</strong>
                  <ul>{endpoint.error_responses.map((item) => <li key={`${item.status}-${item.meaning}`}><code>{item.status}</code> {item.meaning}</li>)}</ul>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
