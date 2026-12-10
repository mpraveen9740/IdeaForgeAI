import { ArrowLeft } from 'lucide-react'
import Brand from '../components/Brand'
import ButtonLink from '../components/ButtonLink'

function NotFoundPage() {
  return (
    <main className="not-found">
      <div>
        <Brand />
        <h1>That page isn’t here.</h1>
        <p>Let’s get you back to finding your next big idea.</p>
        <ButtonLink href="/">
          <ArrowLeft aria-hidden="true" />
          Back to home
        </ButtonLink>
      </div>
    </main>
  )
}

export default NotFoundPage
