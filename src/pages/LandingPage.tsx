import {
  ArrowRight,
  Blocks,
  BookOpenCheck,
  BrainCircuit,
  BriefcaseBusiness,
  Building2,
  Check,
  Clock3,
  Coins,
  Compass,
  Cpu,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Leaf,
  Lightbulb,
  Link2,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
  Target,
  UsersRound,
  WandSparkles,
  type LucideIcon,
} from 'lucide-react'
import ButtonLink from '../components/ButtonLink'
import SectionHeading from '../components/SectionHeading'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'

type IconItem = {
  icon: LucideIcon
  title: string
  description: string
}

const steps: IconItem[] = [
  {
    icon: SlidersHorizontal,
    title: 'Tell us what matters',
    description:
      'Share your interests, skills, experience, team size, budget and timeline.',
  },
  {
    icon: BrainCircuit,
    title: 'Explore your possibilities',
    description:
      'Bring your goals and constraints together to shape a more focused search.',
  },
  {
    icon: Target,
    title: 'Find your direction',
    description:
      'Compare promising directions and choose a challenge worth building for.',
  },
]

const domains: { icon: LucideIcon; title: string }[] = [
  { icon: BrainCircuit, title: 'Artificial Intelligence' },
  { icon: HeartPulse, title: 'Healthcare' },
  { icon: Sprout, title: 'Agriculture' },
  { icon: GraduationCap, title: 'Education' },
  { icon: Leaf, title: 'Environment' },
  { icon: Cpu, title: 'Internet of Things' },
  { icon: Link2, title: 'Blockchain' },
  { icon: BriefcaseBusiness, title: 'Business' },
  { icon: Building2, title: 'Smart Cities' },
  { icon: HandHeart, title: 'Social Impact' },
]

const features: IconItem[] = [
  {
    icon: Compass,
    title: 'Ideas shaped around you',
    description:
      'Start with your interests and strengths instead of a generic list.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Real-world constraints',
    description:
      'Keep scope grounded in your budget, team size and available time.',
  },
  {
    icon: Coins,
    title: 'Clear trade-offs',
    description:
      'Evaluate project directions with practical considerations in mind.',
  },
  {
    icon: BookOpenCheck,
    title: 'A stronger starting point',
    description:
      'Turn an open-ended search into a focused path for your next build.',
  },
]

function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="icon-tile">
      <Icon aria-hidden="true" />
    </span>
  )
}

function ProfilePreview() {
  return (
    <div aria-label="Illustration of a project profile form" className="hero-visual">
      <div aria-hidden="true" className="visual-orbit" />
      <div className="floating-note note-top">
        <WandSparkles aria-hidden="true" />
        <span>Built around your goals</span>
      </div>
      <div className="workspace-card">
        <div className="workspace-top">
          <div className="workspace-brand">
            <span className="workspace-mini-mark">
              <Lightbulb aria-hidden="true" />
            </span>
            <span>IdeaForge workspace</span>
          </div>
          <span aria-hidden="true" className="workspace-dots">
            <span />
            <span />
            <span />
          </span>
        </div>
        <div className="workspace-intro">
          <span className="workspace-label">Your project profile</span>
          <h2>Start with what inspires you.</h2>
        </div>
        <div className="profile-fields">
          <div className="profile-field">
            <span className="field-title">
              <BrainCircuit aria-hidden="true" />
              Skills & interests
            </span>
            <span className="field-content">
              <span className="field-chip">Your strengths</span>
              <span className="field-chip">Your curiosity</span>
            </span>
          </div>
          <div className="profile-field">
            <span className="field-title">
              <Clock3 aria-hidden="true" />
              Time available
            </span>
            <span aria-hidden="true" className="field-placeholder" />
            <span aria-hidden="true" className="field-placeholder short" />
          </div>
          <div className="profile-field">
            <span className="field-title">
              <UsersRound aria-hidden="true" />
              Team size
            </span>
            <span aria-hidden="true" className="field-placeholder" />
          </div>
          <div className="profile-field">
            <span className="field-title">
              <Coins aria-hidden="true" />
              Budget
            </span>
            <span aria-hidden="true" className="field-placeholder short" />
          </div>
        </div>
        <div className="workspace-bottom">
          <div className="workspace-bottom-copy">
            <strong>Your next idea begins with you</strong>
            <span>Shape a search around what you can build.</span>
          </div>
          <span className="workspace-action">
            <ArrowRight aria-hidden="true" />
          </span>
        </div>
      </div>
      <div className="floating-note note-bottom">
        <ShieldCheck aria-hidden="true" />
        <span>Scope that fits your reality</span>
      </div>
    </div>
  )
}

function LandingPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="container hero-grid mx-auto w-full max-w-7xl px-6">
            <div className="hero-copy">
              <span className="eyebrow">
                <span aria-hidden="true" className="eyebrow-dot" />
                Make room for what’s next
              </span>
              <h1>
                Your Next Big Idea <span className="gradient-text">Starts Here.</span>
              </h1>
              <p className="hero-description">
                Discover innovative project ideas tailored to your skills,
                interests and ambitions. Turn real-world problems into
                meaningful solutions with AI.
              </p>
              <div className="hero-actions">
                <ButtonLink href="/signup" withArrow>
                  Get Started
                </ButtonLink>
                <ButtonLink
                  href="#how-it-works"
                  variant="secondary"
                  withArrow
                >
                  See how it works
                </ButtonLink>
              </div>
              <p className="hero-note">
                <Check aria-hidden="true" />
                No blank-page guessing. Start with your own goals.
              </p>
            </div>
            <ProfilePreview />
          </div>
        </section>

        <section aria-label="Designed for different kinds of builders" className="trusted-strip">
          <div className="container trusted-inner mx-auto w-full max-w-7xl px-6">
            <p className="trusted-label">
              A clearer starting point for your next build
            </p>
            <div className="trusted-values">
              <span className="trusted-value">
                <Lightbulb aria-hidden="true" />
                Students
              </span>
              <span className="trusted-value">
                <Blocks aria-hidden="true" />
                Developers
              </span>
              <span className="trusted-value">
                <WandSparkles aria-hidden="true" />
                Innovators
              </span>
              <span className="trusted-value">
                <UsersRound aria-hidden="true" />
                Hackathon teams
              </span>
            </div>
          </div>
        </section>

        <section className="section" id="how-it-works">
          <div className="container mx-auto w-full max-w-7xl px-6">
            <SectionHeading
              description="A thoughtful process helps turn all those possibilities into a project direction that feels right for you."
              eyebrow="How it works"
              title={
                <>
                  From curiosity to <span className="gradient-text">clear direction.</span>
                </>
              }
            />
            <div className="steps-grid">
              {steps.map(({ icon, title, description }, index) => (
                <article className="step-card" key={title}>
                  <span className="step-number">0{index + 1}</span>
                  <IconTile icon={icon} />
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section domains-section" id="domains">
          <div className="container mx-auto w-full max-w-7xl px-6">
            <SectionHeading
              description="Explore meaningful challenges across fields shaping how we live, learn and work."
              eyebrow="Explore your world"
              title={
                <>
                  Big ideas live <span className="gradient-text">everywhere.</span>
                </>
              }
            />
            <div className="domains-grid">
              {domains.map(({ icon, title }) => (
                <article className="domain-card" key={title}>
                  <IconTile icon={icon} />
                  <span>{title}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="features">
          <div className="container mx-auto w-full max-w-7xl px-6">
            <SectionHeading
              description="A good project is more than an interesting topic. Find a direction that fits your ambition and your reality."
              eyebrow="Made for momentum"
              title={
                <>
                  Everything starts with <span className="gradient-text">the right fit.</span>
                </>
              }
            />
            <div className="features-grid">
              {features.map(({ icon, title, description }) => (
                <article className="feature-card" key={title}>
                  <IconTile icon={icon} />
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section why-section" id="why-ideaforge">
          <div className="container mx-auto w-full max-w-7xl px-6">
            <div className="why-panel">
              <div className="why-copy">
                <span className="eyebrow">
                  <span aria-hidden="true" className="eyebrow-dot" />
                  Why IdeaForge AI
                </span>
                <h2>Less searching. More making.</h2>
                <p>
                  The hardest part of a project is often choosing where to
                  begin. IdeaForge AI is designed to help you connect what
                  matters to you with problems worth solving.
                </p>
              </div>
              <div className="why-points">
                <div className="why-point">
                  <Check aria-hidden="true" />
                  <div>
                    <strong>Your context comes first</strong>
                    <span>Ideas should reflect your interests, strengths and goals.</span>
                  </div>
                </div>
                <div className="why-point">
                  <Check aria-hidden="true" />
                  <div>
                    <strong>Ambition meets practicality</strong>
                    <span>Respect your available time, people and resources.</span>
                  </div>
                </div>
                <div className="why-point">
                  <Check aria-hidden="true" />
                  <div>
                    <strong>Build toward real impact</strong>
                    <span>Look beyond the technology to the problem it can solve.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="cta-section" id="get-started">
          <div className="container mx-auto w-full max-w-7xl px-6">
            <div className="cta-card">
              <div className="cta-copy">
                <span className="eyebrow">
                  <span aria-hidden="true" className="eyebrow-dot" />
                  Your next chapter starts here
                </span>
                <h2>Ready to find your next big idea?</h2>
                <p>
                  Start by exploring a process that puts your goals first.
                </p>
              </div>
              <ButtonLink href="/signup" withArrow>
                Get Started
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}

export default LandingPage
