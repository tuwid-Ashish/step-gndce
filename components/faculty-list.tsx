"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  MoreHorizontal,
  Edit,
  Trash,
  Eye,
  EyeOff,
  GraduationCap,
  Briefcase,
  BookOpen,
} from "lucide-react"
import { deleteFaculty, toggleFacultyActive } from "@/app/actions/faculty"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  AssignCoursesDialog,
  type FacultyWithCourses,
} from "@/components/faculty-course-manager"
import { type CourseOption } from "@/components/faculty-course-selector"

interface FacultyActionsProps {
  faculty: FacultyWithCourses
  onAssignCourses?: (faculty: FacultyWithCourses) => void
}

function FacultyActions({ faculty, onAssignCourses }: FacultyActionsProps) {
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${faculty.name}?`)) {
      return
    }

    const result = await deleteFaculty(faculty.id)
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success("Faculty member deleted successfully")
      router.refresh()
    }
  }

  const handleToggleActive = async () => {
    const result = await toggleFacultyActive(faculty.id)
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success(
        `Faculty member ${faculty.isActive ? "deactivated" : "activated"} successfully`
      )
      router.refresh()
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/faculty/${faculty.slug}`} target="_blank">
            <Eye className="h-4 w-4 mr-2" />
            View Public Page
          </Link>
        </DropdownMenuItem>
        {onAssignCourses && (
          <DropdownMenuItem onClick={() => onAssignCourses(faculty)}>
            <BookOpen className="h-4 w-4 mr-2" />
            Assign Courses
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <Link href={`/admin/faculty/${faculty.id}/edit`}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleToggleActive}>
          <EyeOff className="h-4 w-4 mr-2" />
          {faculty.isActive ? "Deactivate" : "Activate"}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDelete} className="text-destructive">
          <Trash className="h-4 w-4 mr-2" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface FacultyListProps {
  faculty: FacultyWithCourses[]
  availableCourses?: CourseOption[]
}

export function FacultyList({ faculty, availableCourses = [] }: FacultyListProps) {
  const [assigningMember, setAssigningMember] = useState<FacultyWithCourses | null>(null)

  if (faculty.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No faculty members found.</p>
        <Button asChild className="mt-4">
          <Link href="/admin/faculty/new">Add First Faculty Member</Link>
        </Button>
      </div>
    )
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Designation</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Teaching &amp; Courses</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {faculty.map((member) => {
            const trainingCount = member.courses.filter(
              (c) => c.type === "INDUSTRIAL_TRAINING"
            ).length
            const diplomaCount = member.courses.filter(
              (c) => c.type === "DIPLOMA"
            ).length

            return (
              <TableRow key={member.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <span>{member.name}</span>
                    {member.roleType === "TRAINER" && (
                      <Badge variant="outline" className="text-xs bg-amber-500/10 text-amber-700 border-amber-300">
                        Trainer
                      </Badge>
                    )}
                    {member.roleType === "STAFF" && (
                      <Badge variant="outline" className="text-xs bg-purple-500/10 text-purple-700 border-purple-300">
                        Staff
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>{member.designation}</TableCell>
                <TableCell>{member.department}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{member.email}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(member.teachesTraining || trainingCount > 0) && (
                      <Badge variant="secondary" className="text-xs flex items-center gap-1">
                        <Briefcase className="h-3 w-3" />
                        Training{trainingCount > 0 ? ` (${trainingCount})` : ""}
                      </Badge>
                    )}
                    {(member.teachesDiploma || diplomaCount > 0) && (
                      <Badge variant="default" className="text-xs flex items-center gap-1">
                        <GraduationCap className="h-3 w-3" />
                        Diploma{diplomaCount > 0 ? ` (${diplomaCount})` : ""}
                      </Badge>
                    )}
                    {availableCourses.length > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs text-primary hover:text-primary"
                        onClick={() => setAssigningMember(member)}
                      >
                        + Courses
                      </Button>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={member.isActive ? "default" : "secondary"}>
                    {member.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <FacultyActions
                    faculty={member}
                    onAssignCourses={
                      availableCourses.length > 0 ? setAssigningMember : undefined
                    }
                  />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>

      {availableCourses.length > 0 && (
        <AssignCoursesDialog
          faculty={assigningMember}
          availableCourses={availableCourses}
          onClose={() => setAssigningMember(null)}
        />
      )}
    </>
  )
}
