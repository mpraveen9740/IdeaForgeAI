import type { ExperienceLevel, ProjectBrief } from '../../types/project'
import TagInput from './TagInput'

type SkillsSelectorProps = {
  value: ProjectBrief
  error?: string
  onChange: <K extends keyof ProjectBrief>(key: K, value: ProjectBrief[K]) => void
}

const experienceLevels: ExperienceLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
]

const programmingLanguageSuggestions = [
  'ABAP', 'Ada', 'Apex', 'AppleScript', 'Assembly', 'Bash', 'C', 'C++',
  'C#', 'Clojure', 'COBOL', 'CoffeeScript', 'Common Lisp', 'Crystal', 'D',
  'Dart', 'Delphi', 'Elixir', 'Elm', 'Erlang', 'F#', 'Fortran', 'Go',
  'Groovy', 'Haskell', 'HTML', 'Java', 'JavaScript', 'Julia', 'Kotlin',
  'Lisp', 'Lua', 'MATLAB', 'Nim', 'Objective-C', 'OCaml', 'Pascal', 'Perl',
  'PHP', 'PL/SQL', 'PowerShell', 'Prolog', 'Python', 'R', 'Racket', 'Ruby',
  'Rust', 'Scala', 'Scheme', 'Scratch', 'Shell', 'Solidity', 'SQL', 'Swift',
  'Tcl', 'TypeScript', 'VB.NET', 'VBA', 'Visual Basic', 'WebAssembly', 'Zig',
]

const technicalSkillSuggestions = [
  '3D Modeling', 'Accessibility', 'Agile Methodologies', 'API Design',
  'Application Security', 'Automated Testing', 'Backend Development',
  'Big Data', 'CI/CD', 'Cloud Architecture', 'Cloud Computing',
  'Computer Vision', 'Content Strategy', 'Cybersecurity', 'Data Analysis',
  'Data Engineering', 'Data Science', 'Data Visualization', 'Database Design',
  'Database Management', 'DevOps', 'Digital Marketing', 'Embedded Systems',
  'Frontend Development', 'Game Development', 'GIS Mapping', 'Graphic Design',
  'Information Architecture', 'Internet of Things', 'Machine Learning',
  'Mobile App Development', 'Network Administration', 'Natural Language Processing',
  'Product Management', 'Project Management', 'Prototyping', 'Quality Assurance',
  'REST APIs', 'Robotics', 'SEO', 'Software Architecture', 'Software Testing',
  'Systems Administration', 'Technical Writing', 'UI/UX Design',
  'Usability Testing', 'User Research', 'Version Control', 'Web Development',
]

const technologySuggestions = [
  'React', 'Node.js', 'Next.js', 'Django', 'Flask', 'FastAPI',
  'TensorFlow', 'PyTorch', 'PostgreSQL', 'MongoDB', 'Firebase', 'AWS',
  'Docker', 'Arduino', 'Raspberry Pi', 'Figma',
]

const interestSuggestions = [
  'Artificial Intelligence', 'Climate Tech', 'Healthcare', 'Education',
  'Accessibility', 'Sustainability', 'Smart Cities', 'Financial Technology',
  'Agriculture', 'Mental Health', 'Robotics', 'Social Impact',
]

function SkillsSelector({ value, error, onChange }: SkillsSelectorProps) {
  return (
    <div className="discovery-field">
      <div className="field-heading">
        <div>
          <span className="field-label">What do you bring to the build?</span>
          <span className="field-hint">
            Add the tools and topics you know—or want to explore.
          </span>
        </div>
      </div>
      <div className="skills-form-grid">
        <TagInput
          id="programming-languages"
          label="Programming languages"
          onChange={(items) => onChange('programmingLanguages', items)}
          placeholder="e.g. TypeScript"
          suggestions={programmingLanguageSuggestions}
          value={value.programmingLanguages}
        />
        <TagInput
          id="technical-skills"
          label="Technical skills"
          onChange={(items) => onChange('technicalSkills', items)}
          placeholder="e.g. UI design"
          suggestions={technicalSkillSuggestions}
          value={value.technicalSkills}
        />
        <label className="discovery-label" htmlFor="experience-level">
          Experience level <span className="required-mark">*</span>
          <select
            aria-required="true"
            id="experience-level"
            onChange={(event) =>
              onChange('experienceLevel', event.target.value as ExperienceLevel | '')
            }
            value={value.experienceLevel}
          >
            <option value="">Select your experience</option>
            {experienceLevels.map((level) => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
          {error && <span className="field-error">{error}</span>}
        </label>
        <TagInput
          id="preferred-technologies"
          label="Preferred technologies (optional)"
          onChange={(items) => onChange('preferredTechnologies', items)}
          placeholder="e.g. React, Arduino"
          suggestions={technologySuggestions}
          value={value.preferredTechnologies}
        />
        <div className="full-span">
          <TagInput
            id="areas-of-interest"
            label="Areas of interest"
            onChange={(items) => onChange('areasOfInterest', items)}
            placeholder="e.g. accessibility, climate"
            suggestions={interestSuggestions}
            value={value.areasOfInterest}
          />
        </div>
      </div>
    </div>
  )
}

export default SkillsSelector
