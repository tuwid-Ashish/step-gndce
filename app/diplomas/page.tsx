import { prisma } from "@/lib/prisma"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GraduationCap, ArrowLeft, UserCheck } from "lucide-react"
import Link from "next/link"
import { DiplomaFilter } from "./diploma-filter"

export const dynamic = 'force-dynamic'

export const metadata = {
  title: "Diploma Courses | STEP-GNDEC",
  description: "Explore our 1-year diploma programs in various fields"
}

const categoryOrder = ["CS_IT", "MECHANICAL", "CIVIL", "ELECTRONICS", "MANAGEMENT", "FASHION", "OTHER"] as const

interface DiplomasPageProps {
  searchParams: Promise<{ faculty?: string }>
}

export default async function DiplomasPage({ searchParams }: DiplomasPageProps) {
  const { faculty: facultySlug } = await searchParams

  const teacher = facultySlug
    ? await prisma.faculty.findUnique({
        where: { slug: facultySlug },
        select: { name: true, slug: true, designation: true, department: true },
      })
    : null

  const diplomasData = await prisma.course.findMany({
    where: {
      type: "DIPLOMA",
      isActive: true,
      ...(facultySlug
        ? {
            faculties: {
              some: {
                slug: facultySlug,
              },
            },
          }
        : {}),
    },
    select: {
      id: true,
      slug: true,
      code: true,
      title: true,
      description: true,
      category: true,
      duration: true,
      eligibility: true,
      highlights: true,
    },
    orderBy: {
      createdAt: "desc"
    }
  })

  // Sort diplomas by category order
  const diplomas = diplomasData.sort((a, b) => {
    const indexA = categoryOrder.indexOf(a.category as typeof categoryOrder[number])
    const indexB = categoryOrder.indexOf(b.category as typeof categoryOrder[number])
    return indexA - indexB
  })

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-10 text-center">
          <Badge className="mb-4" variant="outline">
            <GraduationCap className="mr-2 h-3 w-3" />
            Professional Education
          </Badge>
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">
            {teacher ? `Diplomas Taught by ${teacher.name}` : "Diploma Courses"}
          </h1>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            {teacher
              ? `${teacher.designation} • ${teacher.department}`
              : "One-year diploma programs designed to equip you with industry-relevant skills and knowledge. Build your career with our comprehensive training."}
          </p>
        </div>

        {/* Teacher Filter Banner */}
        {facultySlug && (
          <div className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border bg-muted/40 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <UserCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {teacher
                    ? `Filtered by Instructor: ${teacher.name}`
                    : "Filtered by Faculty Member"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Showing {diplomas.length} diploma course{diplomas.length === 1 ? "" : "s"} assigned to this faculty member
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {teacher && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/faculty/${teacher.slug}`}>
                    <ArrowLeft className="h-4 w-4 mr-1.5" />
                    Back to Profile
                  </Link>
                </Button>
              )}
              <Button variant="default" size="sm" asChild>
                <Link href="/diplomas">Show All Diplomas</Link>
              </Button>
            </div>
          </div>
        )}

        {diplomas.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center space-y-4">
              <GraduationCap className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="text-xl font-semibold">
                {teacher
                  ? `No Diplomas Assigned to ${teacher.name} Yet`
                  : "No Diplomas Available"}
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                {teacher
                  ? "No specific diploma courses have been linked to this profile yet. You can view all diploma courses offered at STEP GNDEC."
                  : "Check back soon for our upcoming diploma programs."}
              </p>
              {facultySlug && (
                <Button asChild>
                  <Link href="/diplomas">View All Diplomas</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <DiplomaFilter diplomas={diplomas} />
        )}
      </div>
    </div>
  )
}
