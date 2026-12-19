import { MongoClient, type Binary, type ObjectId } from 'mongodb'
import { defaultContent, defaultProjects } from '../src/data/defaults'
import type { Content, Project } from '../src/data/types'
import { env } from './env'

export type ProjectDoc = Project & { order: number }
export type FileDoc = { _id: ObjectId; type: string; name: string; data: Binary; createdAt: Date }
export type AdminDoc = { _id: 'admin'; hash: string; salt: string; /** changes with the password, ending old sessions */ version: string }

const client = new MongoClient(env.mongoUri, { serverSelectionTimeoutMS: 10_000 })
const db = client.db(env.mongoDb)

export const contentCol = db.collection<Content & { _id: 'main' }>('content')
export const projectsCol = db.collection<ProjectDoc>('projects')
export const filesCol = db.collection<FileDoc>('files')
export const adminCol = db.collection<AdminDoc>('admin')

export async function connect() {
  await client.connect()
  await projectsCol.createIndex({ slug: 1 }, { unique: true })

  // First run only. The content document is written last, so it marks the seed as complete.
  if (!(await contentCol.findOne({ _id: 'main' }))) {
    if (!(await projectsCol.countDocuments())) {
      await projectsCol.insertMany(defaultProjects.map((p, order) => ({ ...p, order })))
    }
    await contentCol.insertOne({ _id: 'main', ...defaultContent })
    console.log('Empty database: added the starting content.')
  }
}
