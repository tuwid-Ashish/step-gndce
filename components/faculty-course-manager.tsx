"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FacultyCourseSelector, type CourseOption } from "@/components/faculty-course-selector"
import { updateFacultyCourses } from "@/app/actions/faculty"
import { toast } from "sonner"
import { BookOpen, Briefcase, GraduationCap, Loader2, Search, Settings2 } from "lucide-react"

export interface FacultyCourseSummary {
  id: string
  title: string
  code: string
  type: "DIPLOMA" | "INDUSTRIAL_TRAINING"
}

export interface FacultyWithCourses {
  id: string
  slug: string
  name: string
  designation: string
  department: string
  email: string
  roleType?: string
  teachesDiploma: boolean
  teachesTraining: boolean
  isActive: boolean
  courses: FacultyCourseSummary[]
}

interface AssignCoursesDialogProps {
  faculty: FacultyWithCourses | null
  availableCourses: CourseOption[]
  onClose: () => void
}

export function AssignCoursesDialog({
  faculty,
  availableCourses,
  onClose,
}: AssignCoursesDialogProps) {
  const router = useRouter()
  const [selectedIds, setSelectedIds] = useState<string[]>(
    faculty ? faculty.courses.map((c) => c.id) : []
  )
  const [isSaving, setIsSaving] = useState(false)

  // Keep local state synchronized when faculty changes
  const [prevFacultyId, setPrevFacultyId] = useState<string | null>(faculty?.id ?? null)
  if ((faculty?.id ?? null) !== prevFacultyId) {
    setPrevFacultyId(faculty?.id ?? null)
    setSelectedIds(faculty ? faculty.courses.map((c) => c.id) : [])
  }

  const handleSave = async () => {
    if (!faculty) return
    setIsSaving(true)
    const result = await updateFacultyCourses(faculty.id, selectedIds)
    setIsSaving(false)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success(`Updated course assignments for ${faculty.name}`)
      router.refresh()
      onClose()
    }
  }

  return (
    <Dialog open={!!faculty} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Assign Courses &mdash; {faculty?.name}
          </DialogTitle>
          <DialogDescription>
            Selectively choose which Industrial Trainings and Diplomas{" "}
            <span className="font-medium text-foreground">{faculty?.name}</span> ({faculty?.department}) teaches.
          </DialogDescription>
        </DialogHeader>

        <div className="py-2 flex-1 overflow-hidden">
          <FacultyCourseSelector
            courses={availableCourses}
            selectedCourseIds={selectedIds}
            onChange={setSelectedIds}
            maxHeightClassName="max-h-[45vh]"
          />
        </div>

        <DialogFooter className="pt-2 border-t">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={isSaving}>
            {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Save Assignments
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface FacultyCourseManagerProps {
  faculty: FacultyWithCourses[]
  availableCourses: CourseOption[]
}

export function FacultyCourseManager({
  faculty,
  availableCourses,
}: FacultyCourseManagerProps) {
  const [search, setSearch] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("ALL")
  const [roleFilter, setRoleFilter] = useState("ALL")
  const [editingMember, setEditingMember] = useState<FacultyWithCourses | null>(null)

  const departments = Array.from(new Set(faculty.map((f) => f.department))).sort()

  const filteredFaculty = faculty.filter((member) => {
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      member.name.toLowerCase().includes(q) ||
      member.department.toLowerCase().includes(q) ||
      member.courses.some(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q)
      )
    const matchesDept = departmentFilter === "ALL" || member.department === departmentFilter
    const matchesRole = roleFilter === "ALL" || (member.roleType || "FACULTY") === roleFilter
    return matchesSearch && matchesDept && matchesRole
  })

  return (
    <div className="space-y-4">
      {/* General View Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between bg-muted/30 p-3 rounded-lg border">
        <div className="relative w-full md:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search teacher, dept, or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-background"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-[180px] bg-background">
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Departments</SelectItem>
              {departments.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[150px] bg-background">
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Roles</SelectItem>
              <SelectItem value="FACULTY">Faculty</SelectItem>
              <SelectItem value="TRAINER">Trainers</SelectItem>
              <SelectItem value="STAFF">Staff</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Teachers & Their Assigned Trainings / Diplomas */}
      {filteredFaculty.length === 0 ? (
        <div className="text-center py-12 border rounded-lg text-muted-foreground">
          No faculty members match your filter.
        </div>
      ) : (
        <div className="divide-y border rounded-lg bg-card">
          {filteredFaculty.map((member) => {
            const trainings = member.courses.filter((c) => c.type === "INDUSTRIAL_TRAINING")
            const diplomas = member.courses.filter((c) => c.type === "DIPLOMA")

            return (
              <div
                key={member.id}
                className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-muted/20 transition-colors"
              >
                <div className="space-y-1 min-w-0 lg:w-1/3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-base">{member.name}</span>
                    {member.roleType === "TRAINER" && (
                      <Badge variant="outline" className="text-[11px] bg-amber-500/10 text-amber-700 border-amber-300">
                        Trainer
                      </Badge>
                    )}
                    {member.roleType === "STAFF" && (
                      <Badge variant="outline" className="text-[11px] bg-purple-500/10 text-purple-700 border-purple-300">
                        Staff
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {member.designation} &bull; {member.department}
                  </p>
                </div>

                <div className="flex-1 space-y-2">
                  {/* Trainings displayed before Diplomas */}
                  {trainings.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1 mr-1">
                        <Briefcase className="h-3 w-3 text-amber-600" />
                        Trainings:
                      </span>
                      {trainings.map((t) => (
                        <Badge key={t.id} variant="secondary" className="text-xs font-normal">
                          {t.code} &ndash; {t.title}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {diplomas.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1 mr-1">
                        <GraduationCap className="h-3 w-3 text-primary" />
                        Diplomas:
                      </span>
                      {diplomas.map((d) => (
                        <Badge key={d.id} variant="default" className="text-xs font-normal">
                          {d.code} &ndash; {d.title}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {trainings.length === 0 && diplomas.length === 0 && (
                    <span className="text-xs italic text-muted-foreground">
                      No specific trainings or diplomas assigned yet
                    </span>
                  )}
                </div>

                <div className="shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => setEditingMember(member)}
                  >
                    <Settings2 className="h-3.5 w-3.5" />
                    Edit Courses ({member.courses.length})
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <AssignCoursesDialog
        faculty={editingMember}
        availableCourses={availableCourses}
        onClose={() => setEditingMember(null)}
      />
    </div>
  )
}
