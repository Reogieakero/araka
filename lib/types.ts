export type AnnouncementCategory =
  | "General"
  | "Health"
  | "Emergency"
  | "Events"
  | "Public Safety"
  | "Community Development"

export interface Announcement {
  id: string
  title: string
  category: AnnouncementCategory
  content: string
  date: string
  createdAt: string
}

export interface Hotline {
  id: string
  name: string
  department: string
  number: string
  description?: string
}

export type OfficialStatus = "On Duty" | "On Leave" | "On Site"

export interface Official {
  id: string
  name: string
  position: string
  contact: string
  status: OfficialStatus
  imageUrl?: string
}

export interface DocumentApplication {
  id: string
  fullName: string
  address: string
  contactNumber: string
  documentType: string
  purpose: string
  status: "Pending" | "Approved" | "Completed" | "Rejected"
  submittedAt: string
  updatedAt: string
}

export interface Report {
  id: string
  name?: string
  issueType: string
  description: string
  imageUrl?: string
  status: "Pending" | "Resolved"
  submittedAt: string
  updatedAt: string
}
