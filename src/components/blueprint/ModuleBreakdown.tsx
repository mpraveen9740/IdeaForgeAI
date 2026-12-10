import { Blocks } from 'lucide-react'
import type { ProjectModule } from '../../types/developmentBlueprint'

function ModuleItem({ module }: { module: ProjectModule }) {
  return (
    <details className="blueprint-module-item">
      <summary>
        <span><strong>{module.name}</strong><small>{module.responsibility}</small></span>
        <em className={`blueprint-priority is-${module.priority}`}>
          {module.priority === 'high' ? 'Start here' : module.priority === 'medium' ? 'Next' : 'Later'}
        </em>
      </summary>
      <div className="blueprint-module-details">
        <p><strong>Includes</strong> {module.features.join(' · ')}</p>
        <p><strong>Tools</strong> {module.technologies.join(', ') || 'Use the shared project tools'}</p>
        {module.dependencies.length > 0 && <p><strong>Build after</strong> {module.dependencies.join(', ')}</p>}
      </div>
    </details>
  )
}

export default function ModuleBreakdown({ modules }: { modules: ProjectModule[] }) {
  const firstModules = modules.slice(0, 4)
  const additionalModules = modules.slice(4)
  return (
    <section className="blueprint-section blueprint-compact-section" id="modules" aria-labelledby="blueprint-modules-title">
      <div className="blueprint-section-heading">
        <Blocks aria-hidden="true" />
        <div><span>What needs building</span><h2 id="blueprint-modules-title">Main parts</h2></div>
      </div>
      <div className="blueprint-module-list">
        {firstModules.map((module) => <ModuleItem key={module.name} module={module} />)}
      </div>
      {additionalModules.length > 0 && (
        <details className="blueprint-inline-details">
          <summary>Show {additionalModules.length} more parts</summary>
          <div className="blueprint-module-list blueprint-extra-modules">
            {additionalModules.map((module) => <ModuleItem key={module.name} module={module} />)}
          </div>
        </details>
      )}
    </section>
  )
}
