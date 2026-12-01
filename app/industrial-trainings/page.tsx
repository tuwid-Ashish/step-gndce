import { prisma } from "@/lib/prisma"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Briefcase, ArrowLeft, UserCheck } from "lucide-react"
import Link from "next/link"
import { TrainingFilter } from "./training-filter"

export const dynamic = 'force-dynamic'

export const metadata = {
  title: "Industrial Trainings | STEP-GNDEC",
  description: "Short-term industrial training programs for skill development"
}

const categoryOrder = ["CS_IT", "MECHANICAL", "CIVIL", "ELECTRONICS", "MANAGEMENT", "FASHION", "OTHER"] as const

interface TrainingsPageProps {
  searchParams: Promise<{ faculty?: string }>
}

export default async function TrainingsPage({ searchParams }: TrainingsPageProps) {
  const { faculty: facultySlug } = await searchParams

  const teacher = facultySlug
    ? await prisma.faculty.findUnique({
        where: { slug: facultySlug },
        select: { name: true, slug: true, designation: true, department: true },
      })
    : null

  const trainingsData = await prisma.course.findMany({
    where: {
      type: "INDUSTRIAL_TRAINING",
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
    }
  })

  // Sort trainings by category order
  const trainings = trainingsData.sort((a, b) => {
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
            <Briefcase className="mr-2 h-3 w-3" />
            Skill Development
          </Badge>
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">
            {teacher ? `Trainings by ${teacher.name}` : "Industrial Training Programs"}
          </h1>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            {teacher
              ? `${teacher.designation} • ${teacher.department}`
              : "Short-term training programs (6 weeks to 6 months) focused on industry-relevant skills and practical knowledge."}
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
                  Showing {trainings.length} industrial training program{trainings.length === 1 ? "" : "s"} taught by this instructor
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
                <Link href="/industrial-trainings">Show All Trainings</Link>
              </Button>
            </div>
          </div>
        )}

        {trainings.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center space-y-4">
              <Briefcase className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="text-xl font-semibold">
                {teacher
                  ? `No Trainings Assigned to ${teacher.name} Yet`
                  : "No Trainings Available"}
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                {teacher
                  ? "No specific industrial training programs have been linked to this profile yet. You can view all industrial training programs offered at STEP GNDEC."
                  : "Check back soon for our upcoming training programs."}
              </p>
              {facultySlug && (
                <Button asChild>
                  <Link href="/industrial-trainings">View All Trainings</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <TrainingFilter trainings={trainings} />
        )}
      </div>
    </div>
  )
}
