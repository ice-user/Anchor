import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Users } from "lucide-react";

export function EnrolledStudentsDialog({ courseId }: { courseId: number }) {
  const [open, setOpen] = useState(false);

  // Fetch enrolled students
  const { data: students = [], isLoading } = useQuery({
    queryKey: ["enrolledStudents", courseId],
    queryFn: async () => {
      const res = await fetch(
        buildUrl(api.enrollments.getStudents.path, { courseId })
      );
      if (!res.ok) throw new Error("Failed to fetch students");
      return res.json();
    },
    enabled: open,
  });

  const statusColors: Record<string, string> = {
    approved: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    rejected: "bg-red-100 text-red-800",
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex-1">
          <Users className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enrolled Students</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div>Loading students...</div>
        ) : students.length === 0 ? (
          <div className="text-center text-gray-600 py-6">
            No students enrolled yet.
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {students.map((student: any) => (
              <div
                key={student.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
              >
                <div className="flex-1">
                  <p className="font-medium">{student.username}</p>
                  <p className="text-sm text-gray-600">ID: {student.id}</p>
                </div>
                <Badge className={statusColors[student.enrollmentStatus] || ""}>
                  {student.enrollmentStatus}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
