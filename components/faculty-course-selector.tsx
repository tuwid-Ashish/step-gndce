"use client"

import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Search, Briefcase, GraduationCap, CheckSquare, XCircle } from "lucide-react"

export interface CourseOption {
  id: string
  title: string
  code: string
  type: "DIPLOMA" | "INDUSTRIAL_TRAINING"
  category: string
  duration: string
}

interface FacultyCourseSelectorProps {
  courses: CourseOption[]
  selectedCourseIds: string[]
  onChange: (courseIds: string[]) => void
  maxHeightClassName?: string
}

const CATEGORY_LABELS: Record<string, string> = {
  CS_IT: "CS & IT",
  MECHANICAL: "Mechanical",
  CIVIL: "Civil",
  ELECTRONICS: "Electronics",
  MANAGEMENT: "Management",
  FASHION: "Fashion",
  OTHER: "Other",
}

const CATEGORY_ORDER = [
  "CS_IT",
  "MECHANICAL",
  "CIVIL",
  "ELECTRONICS",
  "MANAGEMENT",
  "FASHION",
  "OTHER",
]

export function FacultyCourseSelector({
  courses,
  selectedCourseIds,
  onChange,
  maxHeightClassName = "max-h-80",
}: FacultyCourseSelectorProps) {
  const [typeFilter, setTypeFilter] = useState<"ALL" | "INDUSTRIAL_TRAINING" | "DIPLOMA">("ALL")
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL")
  const [searchQuery, setSearchQuery] = useState("")

  // Sort courses so Industrial Trainings appear BEFORE Diplomas
  const sortedCourses = useMemo(() => {
    return [...courses].sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "INDUSTRIAL_TRAINING" ? -1 : 1
      }
      const catDiff = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)
      if (catDiff !== 0) return catDiff
      return a.title.localeCompare(b.title)
    })
  }, [courses])

  const availableCategories = useMemo(() => {
    const typeFiltered =
      typeFilter === "ALL"
        ? sortedCourses
        : sortedCourses.filter((c) => c.type === typeFilter)
    return Array.from(new Set(typeFiltered.map((c) => c.category))).sort(
      (a, b) => CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b)
    )
  }, [sortedCourses, typeFilter])

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return sortedCourses.filter((course) => {
      if (typeFilter !== "ALL" && course.type !== typeFilter) return false
      if (categoryFilter !== "ALL" && course.category !== categoryFilter) return false
      if (q) {
        return (
          course.title.toLowerCase().includes(q) ||
          course.code.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [sortedCourses, typeFilter, categoryFilter, searchQuery])

  const trainingCount = sortedCourses.filter((c) => c.type === "INDUSTRIAL_TRAINING").length
  const diplomaCount = sortedCourses.filter((c) => c.type === "DIPLOMA").length
  const selectedTrainingsCount = sortedCourses.filter(
    (c) => c.type === "INDUSTRIAL_TRAINING" && selectedCourseIds.includes(c.id)
  ).length
  const selectedDiplomasCount = sortedCourses.filter(
    (c) => c.type === "DIPLOMA" && selectedCourseIds.includes(c.id)
  ).length

  const toggleCourse = (courseId: string) => {
    if (selectedCourseIds.includes(courseId)) {
      onChange(selectedCourseIds.filter((id) => id !== courseId))
    } else {
      onChange([...selectedCourseIds, courseId])
    }
  }

  const selectAllFiltered = () => {
    const merged = new Set([...selectedCourseIds, ...filteredCourses.map((c) => c.id)])
    onChange(Array.from(merged))
  }

  const clearFiltered = () => {
    const filteredIds = new Set(filteredCourses.map((c) => c.id))
    onChange(selectedCourseIds.filter((id) => !filteredIds.has(id)))
  }

  return (
    <div className="space-y-4">
      {/* Selection Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2.5 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-muted-foreground">Assigned:</span>
          <Badge variant="secondary" className="gap-1">
            <Briefcase className="h-3 w-3" />
            {selectedTrainingsCount} Training{selectedTrainingsCount === 1 ? "" : "s"}
          </Badge>
          <Badge variant="default" className="gap-1">
            <GraduationCap className="h-3 w-3" />
            {selectedDiplomasCount} Diploma{selectedDiplomasCount === 1 ? "" : "s"}
          </Badge>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={selectAllFiltered}
            disabled={filteredCourses.length === 0}
          >
            <CheckSquare className="h-3.5 w-3.5 mr-1" />
            Select Visible
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-muted-foreground"
            onClick={clearFiltered}
            disabled={filteredCourses.length === 0}
          >
            <XCircle className="h-3.5 w-3.5 mr-1" />
            Clear Visible
          </Button>
        </div>
      </div>

      {/* Type Filter: All Courses | Trainings (before Diplomas) | Diplomas */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={typeFilter === "ALL" ? "default" : "outline"}
            onClick={() => {
              setTypeFilter("ALL")
              setCategoryFilter("ALL")
            }}
          >
            All Courses ({sortedCourses.length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={typeFilter === "INDUSTRIAL_TRAINING" ? "default" : "outline"}
            onClick={() => {
              setTypeFilter("INDUSTRIAL_TRAINING")
              setCategoryFilter("ALL")
            }}
            className="gap-1.5"
          >
            <Briefcase className="h-3.5 w-3.5" />
            Industrial Trainings ({trainingCount})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={typeFilter === "DIPLOMA" ? "default" : "outline"}
            onClick={() => {
              setTypeFilter("DIPLOMA")
              setCategoryFilter("ALL")
            }}
            className="gap-1.5"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Diplomas ({diplomaCount})
          </Button>
        </div>

        {/* Category Filter + Search */}
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={categoryFilter === "ALL" ? "secondary" : "ghost"}
              className="h-7 px-2.5 text-xs"
              onClick={() => setCategoryFilter("ALL")}
            >
              All Departments
            </Button>
            {availableCategories.map((cat) => (
              <Button
                key={cat}
                type="button"
                size="sm"
                variant={categoryFilter === cat ? "secondary" : "ghost"}
                className="h-7 px-2.5 text-xs"
                onClick={() => setCategoryFilter(cat)}
              >
                {CATEGORY_LABELS[cat] || cat}
              </Button>
            ))}
          </div>

          <div className="relative w-full sm:w-56 shrink-0">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search course or code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Course Checklist */}
      <div className={`overflow-y-auto rounded-lg border divide-y ${maxHeightClassName}`}>
        {filteredCourses.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            No active courses match your current filter.
          </div>
        ) : (
          filteredCourses.map((course) => {
            const isChecked = selectedCourseIds.includes(course.id)
            return (
              <label
                key={course.id}
                className={`flex items-start gap-3 p-3 cursor-pointer transition-colors hover:bg-muted/50 ${
                  isChecked ? "bg-primary/5" : ""
                }`}
              >
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={() => toggleCourse(course.id)}
                  className="mt-0.5"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-medium leading-tight">
                      {course.title}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <Badge
                      variant={course.type === "DIPLOMA" ? "default" : "secondary"}
                      className="text-[10px] px-1.5 py-0"
                    >
                      {course.type === "DIPLOMA" ? "Diploma" : "Training"}
                    </Badge>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-mono">
                      {course.code}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">
                      {CATEGORY_LABELS[course.category] || course.category} • {course.duration}
                    </span>
                  </div>
                </div>
              </label>
            )
          })
        )}
      </div>
    </div>
  )
}
