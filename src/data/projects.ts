/** Projects come from the database. Edit them at /admin. */
import { getData } from './store'
import { projectCategories } from './types'

export type { Project, ProjectCategory } from './types'

export const projectFilters = ['All', ...projectCategories] as const
export type ProjectFilter = (typeof projectFilters)[number]

export const { projects } = getData()
