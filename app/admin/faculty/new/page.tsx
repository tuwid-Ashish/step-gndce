import { prisma } from "@/lib/prisma"
import { NewFacultyClient } from "./new-faculty-client"

export const metadata = {
  title: "Add Faculty - Admin",
  description: "Create a new faculty member profile",
}

export default async function NewFacultyPage() {
  const availableCourses = await prisma.course.findMany({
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
  })

  return <NewFacultyClient availableCourses={availableCourses} />
}
