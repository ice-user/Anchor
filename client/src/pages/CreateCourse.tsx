import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useLocation } from "wouter";
import { Layout } from "@/components/Layout";

const createCourseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  thumbnailUrl: z.string().url("Invalid URL").optional(),
  totalModules: z.coerce.number().min(1, "At least one module is required"),
});

type CreateCourseSchema = z.infer<typeof createCourseSchema>;

export function CreateCourse() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateCourseSchema>({
    resolver: zodResolver(createCourseSchema),
  });

  const createCourseMutation = useMutation({
    mutationFn: async (data: CreateCourseSchema) => {
      const res = await fetch(api.courses.create.path, {
        method: api.courses.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        throw new Error("Course creation failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.courses.list.path] });
      setLocation("/");
    },
  });

  const onSubmit = (data: CreateCourseSchema) => {
    createCourseMutation.mutate(data);
  };

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle className="text-2xl">Create Course</CardTitle>
            <CardDescription>
              Fill in the details below to create a new course.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" {...register("title")} />
                {errors.title && (
                  <p className="text-red-500 text-sm">{errors.title.message}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" {...register("description")} />
                {errors.description && (
                  <p className="text-red-500 text-sm">
                    {errors.description.message}
                  </p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
                <Input id="thumbnailUrl" {...register("thumbnailUrl")} />
                {errors.thumbnailUrl && (
                  <p className="text-red-500 text-sm">
                    {errors.thumbnailUrl.message}
                  </p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="totalModules">Total Modules</Label>
                <Input
                  id="totalModules"
                  type="number"
                  {...register("totalModules")}
                />
                {errors.totalModules && (
                  <p className="text-red-500 text-sm">
                    {errors.totalModules.message}
                  </p>
                )}
              </div>
              {createCourseMutation.isError && (
                <p className="text-red-500 text-sm">
                  Failed to create course.
                </p>
              )}
              <Button
                type="submit"
                className="w-full"
                disabled={createCourseMutation.isPending}
              >
                {createCourseMutation.isPending
                  ? "Creating course..."
                  : "Create Course"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
