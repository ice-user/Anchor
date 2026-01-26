import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, BookOpen, Users, Calendar, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const enrollSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  enrollmentCode: z.string().optional(),
});

type EnrollInput = z.infer<typeof enrollSchema>;

export function CourseEnrollment() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [enrollmentData, setEnrollmentData] = useState<EnrollInput | null>(null);
  const courseId = Number(id);

  const form = useForm<EnrollInput>({
    resolver: zodResolver(enrollSchema),
    defaultValues: {
      email: "",
      enrollmentCode: "",
    },
  });

  // Fetch course details
  const { data: course, isLoading } = useQuery({
    queryKey: ["publicCourse", courseId],
    queryFn: async () => {
      const res = await fetch(
        buildUrl(api.publicEnrollments.get.path, { id: courseId })
      );
      if (!res.ok) throw new Error("Course not found");
      return res.json();
    },
    enabled: courseId > 0,
  });

  // Check current enrollment status
  const { data: enrollments = [] } = useQuery({
    queryKey: ["studentEnrollments"],
    queryFn: async () => {
      const res = await fetch(api.enrollments.list.path);
      if (!res.ok) throw new Error("Failed to fetch enrollments");
      return res.json();
    },
    enabled: !!user,
  });

  const currentEnrollment = enrollments.find((e: any) => e.courseId === courseId);

  // Enroll mutation
  const enrollMutation = useMutation({
    mutationFn: async (data: EnrollInput) => {
      const res = await fetch(api.enrollments.enroll.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          enrollmentCode: data.enrollmentCode || undefined,
          email: data.email,
        }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to enroll");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studentEnrollments"] });
      form.reset();
      setShowConfirmDialog(false);
      setEnrollmentData(null);
    },
  });

  const onEnrollClick = (data: EnrollInput) => {
    setEnrollmentData(data);
    setShowConfirmDialog(true);
  };

  const confirmEnroll = () => {
    if (enrollmentData) {
      enrollMutation.mutate(enrollmentData);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">Loading...</CardContent>
        </Card>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-red-600 mb-4">Course not found</p>
            <Button onClick={() => navigate("/courses")} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Courses
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10 max-w-4xl mx-auto">
      <Button
        variant="outline"
        onClick={() => navigate("/courses")}
        className="mb-4"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Course Info */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            {course.thumbnailUrl && (
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="w-full h-64 object-cover rounded-t-lg"
              />
            )}
            <CardHeader>
              <CardTitle className="text-3xl">{course.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">About this Course</h3>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {course.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2 text-blue-700 font-semibold">
                    <Users className="w-5 h-5" />
                    {course.enrolledCount} students
                  </div>
                  <p className="text-sm text-gray-600">Currently enrolled</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2 text-green-700 font-semibold">
                    <Calendar className="w-5 h-5" />
                    Active
                  </div>
                  <p className="text-sm text-gray-600">Course is active</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enrollment Card */}
        <Card className="h-fit sticky top-20">
          <CardHeader>
            <CardTitle>Enrollment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!user ? (
              <div className="text-center space-y-4">
                <p className="text-gray-600 text-sm">
                  Sign in to enroll in this course
                </p>
                <Button
                  className="w-full"
                  onClick={() => navigate("/login")}
                >
                  Sign In
                </Button>
              </div>
            ) : currentEnrollment ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-semibold text-green-700">
                      {currentEnrollment.status === "approved"
                        ? "Enrolled"
                        : "Enrollment Pending"}
                    </p>
                    <p className="text-xs text-gray-600">
                      Status: {currentEnrollment.status}
                    </p>
                  </div>
                </div>
                {currentEnrollment.status === "approved" && (
                  <Button
                    className="w-full"
                    onClick={() => navigate("/dashboard")}
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Go to Dashboard
                  </Button>
                )}
                {currentEnrollment.status === "pending" && (
                  <div className="p-3 bg-yellow-50 rounded border border-yellow-200">
                    <p className="text-sm text-yellow-800">
                      Your enrollment is pending teacher approval.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Join this course to access class schedules and materials.
                </p>

                <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
                  <DialogTrigger asChild>
                    <div className="space-y-3">
                      <Form {...form}>
                        <form
                          onSubmit={form.handleSubmit(onEnrollClick)}
                          className="space-y-4"
                        >
                          <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Email Address</FormLabel>
                                <FormControl>
                                  <Input
                                    type="email"
                                    placeholder="your.email@example.com"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          {course.courseCode && (
                            <FormField
                              control={form.control}
                              name="enrollmentCode"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Enrollment Code (Optional)</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="Enter code if provided"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          )}

                          <Button
                            type="submit"
                            disabled={enrollMutation.isPending}
                            className="w-full"
                          >
                            {enrollMutation.isPending ? "Enrolling..." : "Enroll Now"}
                          </Button>

                          {enrollMutation.isError && (
                            <p className="text-sm text-red-600 text-center">
                              {(enrollMutation.error as Error)?.message}
                            </p>
                          )}
                        </form>
                      </Form>
                    </div>
                  </DialogTrigger>

                  {/* Confirmation Dialog */}
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Confirm Enrollment</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm text-gray-700">
                          <span className="font-semibold">Course:</span> {course.title}
                        </p>
                        <p className="text-sm text-gray-700 mt-2">
                          <span className="font-semibold">Email:</span> {enrollmentData?.email}
                        </p>
                      </div>
                      <p className="text-sm text-gray-600">
                        Are you sure you want to enroll in this course? You'll be able to access all course materials and join scheduled classes.
                      </p>
                      <div className="flex gap-3">
                        <Button
                          variant="outline"
                          onClick={() => setShowConfirmDialog(false)}
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={confirmEnroll}
                          disabled={enrollMutation.isPending}
                          className="flex-1"
                        >
                          {enrollMutation.isPending ? "Enrolling..." : "Yes, Enroll Me"}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
