import { UsersRound } from 'lucide-react'
import type { TeamRole } from '../../types/developmentBlueprint'

export default function TeamAllocation({ roles }: { roles: TeamRole[] }) {
  return (
    <section className="blueprint-section" id="team" aria-labelledby="blueprint-team-title">
      <div className="blueprint-section-heading">
        <UsersRound aria-hidden="true" />
        <div><span>Suggested collaboration</span><h2 id="blueprint-team-title">Team allocation</h2></div>
      </div>
      <p className="blueprint-section-intro">Role labels are placeholders; assign work according to the team’s actual skills and availability.</p>
      <div className="blueprint-card-grid">
        {roles.map((role) => (
          <article className="blueprint-subcard" key={role.role}>
            <div className="blueprint-card-topline"><h3>{role.role}</h3><span>{role.estimated_hours} person-hours</span></div>
            <p>{role.responsibility}</p>
            <div className="blueprint-role-details">
              <div><h4>Modules</h4><p>{role.assigned_modules.join(', ')}</p></div>
              <div><h4>Relevant skills</h4><p>{role.required_skills.join(', ') || 'To be agreed with the team'}</p></div>
              <div><h4>Deliverables</h4><ul>{role.deliverables.map((item) => <li key={item}>{item}</li>)}</ul></div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
