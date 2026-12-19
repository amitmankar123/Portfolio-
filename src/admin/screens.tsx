import type { ReactNode } from 'react'
import { skillIcons } from '../data/icons'
import { socialIcons, type Content, type SectionName, type SocialIcon } from '../data/types'
import { api, ApiError, useSite } from './api'
import { ImageField, List, NumberField, PdfField, Select, Text, TextList, Toggle } from './fields'
import { Form } from './form'
import { Columns, PageTitle, Panel } from './ui'

/** A form bound to one section of the site content. */
function SectionForm<K extends SectionName>({ name, children }: { name: K; children: ReactNode }) {
  const { data, setContent } = useSite()
  return (
    <Form<Content[K]>
      key={name}
      initial={data.content[name]}
      onSave={async (value) => {
        const saved = await api<Content[K]>('PUT', `/content/${name}`, value)
        setContent(name, saved)
        return saved
      }}
    >
      {children}
    </Form>
  )
}

const socialLabels: Record<SocialIcon, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  x: 'X',
  dribbble: 'Dribbble',
  instagram: 'Instagram',
  facebook: 'Facebook',
  youtube: 'YouTube',
  whatsapp: 'WhatsApp',
}

export function Profile() {
  return (
    <>
      <PageTitle title="Profile" hint="Your photo, name and contact details." />
      <SectionForm name="profile">
        <Panel title="Photo and resume">
          <ImageField path="portrait" label="Your photo" hint="Shown in the About section. A portrait shape (4:5) works best." tall />
          <PdfField path="resumeUrl" label="Resume" hint="With no PDF, the Download Resume button is hidden." />
        </Panel>
        <Panel title="Intro">
          <Columns>
            <Text path="name" label="Name" />
            <Text path="initials" label="Initials" hint="Used as the logo in the menu." />
          </Columns>
          <Text path="role" label="Role" />
          <Text path="tagline" label="Tagline" rows={3} />
        </Panel>
        <Panel title="Availability badge">
          <Toggle path="availability.show" label="Show the badge" />
          <Columns>
            <Text path="availability.label" label="Text" />
            <Text path="availability.month" label="Month" hint="Leave empty to show the current month." placeholder="March 2027" />
          </Columns>
        </Panel>
        <Panel title="Contact">
          <Columns>
            <Text path="email" label="Email" type="email" />
            <Text path="phone" label="Phone number" type="tel" hint="Public on your site. Leave empty to hide it." />
            <Text path="location.city" label="City" />
            <Text path="location.country" label="Country" />
          </Columns>
          <Text path="location.timeZone" label="Time zone" hint="For the local clock, e.g. Asia/Kolkata." />
        </Panel>
        <Panel title="Social links">
          <List path="socials" item="link" max={12} empty={{ name: '', href: '', icon: 'github' }}>
            {(p) => (
              <>
                <Columns>
                  <Text path={`${p}.name`} label="Name" />
                  <Select path={`${p}.icon`} label="Icon" options={socialIcons.map((v) => ({ value: v, label: socialLabels[v] }))} />
                </Columns>
                <Text path={`${p}.href`} label="Link" type="url" placeholder="https://" />
              </>
            )}
          </List>
        </Panel>
      </SectionForm>
    </>
  )
}

export function About() {
  return (
    <>
      <PageTitle title="About & numbers" hint="Your bio and the numbers that count up on the page." />
      <SectionForm name="about">
        <Panel title="Numbers">
          <List path="stats" item="number" min={1} max={3} empty={{ value: 0, suffix: '+', label: '' }}>
            {(p) => (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-[1fr_1fr_2fr]">
                <NumberField path={`${p}.value`} label="Number" />
                <Text path={`${p}.suffix`} label="After it" placeholder="+" />
                <div className="col-span-2 sm:col-span-1">
                  <Text path={`${p}.label`} label="Label" />
                </div>
              </div>
            )}
          </List>
        </Panel>
        <Panel title="Bio">
          <Text path="bio" label="Who you are" rows={7} />
        </Panel>
        <Panel title="Right now">
          <Text path="currently.building" label="Building" />
          <Text path="currently.learning" label="Learning" />
        </Panel>
      </SectionForm>
    </>
  )
}

const iconOptions = [
  { value: '', label: 'No logo' },
  ...Object.entries(skillIcons)
    .map(([value, icon]) => ({ value, label: icon.title }))
    .sort((a, b) => a.label.localeCompare(b.label)),
]

export function Skills() {
  return (
    <>
      <PageTitle title="Skills" hint="Skills are shown in groups. The note appears on hover." />
      <SectionForm name="skills">
        <List path="" item="group" max={12} empty={{ title: '', skills: [] }}>
          {(g) => (
            <>
              <Text path={`${g}.title`} label="Group name" />
              <List path={`${g}.skills`} item="skill" empty={{ name: '', icon: '', note: '' }}>
                {(p) => (
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Text path={`${p}.name`} label="Name" />
                    <Select path={`${p}.icon`} label="Logo" options={iconOptions} />
                    <Text path={`${p}.note`} label="Note" />
                  </div>
                )}
              </List>
            </>
          )}
        </List>
      </SectionForm>
    </>
  )
}

export function Services() {
  return (
    <>
      <PageTitle title="Services" />
      <SectionForm name="services">
        <List path="" item="service" max={12} empty={{ title: '', description: '', tags: [], image: '' }}>
          {(p) => (
            <>
              <Text path={`${p}.title`} label="Title" />
              <Text path={`${p}.description`} label="Description" rows={3} />
              <TextList path={`${p}.tags`} label="Tags" hint="Separate with commas." by="comma" />
              <ImageField path={`${p}.image`} label="Preview image" hint="Follows the cursor on desktop." />
            </>
          )}
        </List>
      </SectionForm>
    </>
  )
}

export function Experience() {
  return (
    <>
      <PageTitle title="Experience" hint="Jobs and education, newest first." />
      <SectionForm name="experience">
        <List path="" item="entry" max={30} empty={{ org: '', role: '', period: '', points: [] }}>
          {(p) => (
            <>
              <Columns>
                <Text path={`${p}.role`} label="Role or degree" />
                <Text path={`${p}.org`} label="Company or school" />
              </Columns>
              <Text path={`${p}.period`} label="Period" placeholder="2024 — Present" />
              <TextList path={`${p}.points`} label="Highlights" hint="One per line." by="line" />
            </>
          )}
        </List>
      </SectionForm>
    </>
  )
}

export function Testimonials() {
  return (
    <>
      <PageTitle title="Testimonials" hint="With none, the section is hidden." />
      <SectionForm name="testimonials">
        <List path="" item="testimonial" max={30} empty={{ quote: '', name: '', role: '' }}>
          {(p) => (
            <>
              <Text path={`${p}.quote`} label="Quote" rows={3} />
              <Columns>
                <Text path={`${p}.name`} label="Name" />
                <Text path={`${p}.role`} label="Role and company" />
              </Columns>
            </>
          )}
        </List>
      </SectionForm>
    </>
  )
}

export function Headings() {
  return (
    <>
      <PageTitle title="Headings" hint="The large titles of each section." />
      <SectionForm name="headings">
        <Panel>
          <Text path="about" label="About" />
          <Text path="work" label="Work" />
          <Text path="skills" label="Skills" />
          <Text path="services" label="Services" />
          <Text path="experience" label="Experience" />
          <Text path="contact" label="Contact" />
          <TextList path="marquee" label="Scrolling words under the intro" hint="Separate with commas." by="comma" />
        </Panel>
      </SectionForm>
    </>
  )
}

const emptyPassword = { current: '', next: '', repeat: '' }

export function Password() {
  return (
    <>
      <PageTitle title="Password" hint="Changing it logs out every other device." />
      <Form
        initial={emptyPassword}
        saveLabel="Change password"
        onSave={async (v) => {
          if (v.next !== v.repeat) throw new ApiError('Nothing was changed.', 400, { repeat: 'The new passwords don’t match.' })
          await api('PUT', '/auth/password', { current: v.current, next: v.next })
          return emptyPassword
        }}
      >
        <Panel>
          <Text path="current" label="Current password" type="password" autoComplete="current-password" />
          <Text path="next" label="New password" type="password" hint="At least 8 characters." autoComplete="new-password" />
          <Text path="repeat" label="Repeat new password" type="password" autoComplete="new-password" />
        </Panel>
      </Form>
    </>
  )
}
