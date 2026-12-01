import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { EditFacultyClient } from "./edit-faculty-client"

export const metadata = {
  title: "Edit Faculty - Admin",
  description: "Edit faculty member information",
}

interface EditFacultyPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function EditFacultyPage({ params }: EditFacultyPageProps) {
  const { id } = await params
  const [faculty, availableCourses] = await Promise.all([
    prisma.faculty.findUnique({
      where: { id },
      include: {
        courses: {
          select: { id: true },
        },
      },
    }),
    prisma.course.findMany({
      where: { isActive: true },
      select: {
        id: true,
        title: true,
        code: true,
        type: true,
        category: true,
        duration: true,
      },
      orderBy: [{ type: "desc" }, { title: "asc" }],
    }),
  ])

  if (!faculty) {
    notFound()
  }

  return <EditFacultyClient faculty={faculty} availableCourses={availableCourses} />
}
