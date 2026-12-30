export type Repo = { name: string; owner: string; languages: Record<string, number> }

export type Project = {
  slug: string
  name: string
  text: string
  link: string
  icon?: string
  shots: string[]
  repos: Repo[]
}

export type Profile = { name: string; links: Record<string, string> }

export type Cortex = {
  profile(): Promise<Profile>
  featured(): Promise<Project[]>
  project(slug: string): Promise<Project>
  repos(): Promise<Repo[]>
}

export type Activity = {
  first(): Promise<Date>
  days(): Promise<number[]>
}

export type Crop = { x: number; y: number; width: number; height: number }

export type Raster = {
  size(url: string): Promise<{ width: number; height: number }>
  cut(url: string, crop: Crop, width: number): Promise<string>
  haze(url: string, crop: Crop): Promise<string>
  icon(url: string): Promise<string>
}
