import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { Button } from "@/components/ui/button";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Calendar, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const createClassSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  timeZone: z.string().default("UTC"),
  meetingPlatform: z.enum(["google_meet", "ms_teams", "zoom", "custom"]),
  meetingUrl: z.string().min(1, "Meeting URL is required"),
  isRecurring: z.boolean().default(false),
  recurringPattern: z.enum(["weekly", "bi-weekly"]).optional(),
});

type CreateClassInput = z.infer<typeof createClassSchema>;

export function ClassScheduleDialog({ courseId }: { courseId: number }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const form = useForm<CreateClassInput>({
    resolver: zodResolver(createClassSchema),
    defaultValues: {
      title: "",
      description: "",
      startTime: "",
      endTime: "",
      timeZone: "UTC",
      meetingPlatform: "google_meet",
      meetingUrl: "",
      isRecurring: false,
    },
  });

  // Fetch class schedules
  const { data: classes = [], isLoading } = useQuery({
    queryKey: ["classSchedules", courseId],
    queryFn: async () => {
      const res = await fetch(
        buildUrl(api.classSchedules.list.path, { courseId })
      );
      if (!res.ok) throw new Error("Failed to fetch class schedules");
      return res.json();
    },
    enabled: open,
  });

  // Create class mutation
  const createClassMutation = useMutation({
    mutationFn: async (data: CreateClassInput) => {
      const res = await fetch(
        buildUrl(api.classSchedules.create.path, { courseId }),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      );
      if (!res.ok) throw new Error("Failed to create class");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classSchedules", courseId] });
      form.reset();
    },
  });

  // Cancel class mutation
  const cancelClassMutation = useMutation({
    mutationFn: async (classId: number) => {
      const res = await fetch(
        buildUrl(api.classSchedules.cancel.path, { id: classId }),
        { method: "POST" }
      );
      if (!res.ok) throw new Error("Failed to cancel class");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classSchedules", courseId] });
    },
  });

  const onSubmit = (data: CreateClassInput) => {
    createClassMutation.mutate(data);
  };

  const platformLabels: Record<string, string> = {
    google_meet: "Google Meet",
    ms_teams: "Microsoft Teams",
    zoom: "Zoom",
    custom: "Custom Link",
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex-1">
          <Calendar className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage Class Schedules</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-6">
          {/* Create New Class Form */}
          <div className="space-y-4 border-b pb-6">
            <h3 className="font-semibold">Schedule New Class</h3>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Class Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Week 1 Lecture" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Class agenda, topics to cover..."
                          className="min-h-20"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="startTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Time</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="endTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Time</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="timeZone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time Zone</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="UTC">UTC</SelectItem>
                          <SelectItem value="EST">EST (Eastern)</SelectItem>
                          <SelectItem value="CST">CST (Central)</SelectItem>
                          <SelectItem value="MST">MST (Mountain)</SelectItem>
                          <SelectItem value="PST">PST (Pacific)</SelectItem>
                          <SelectItem value="IST">IST (India)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="meetingPlatform"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Meeting Platform</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="google_meet">Google Meet</SelectItem>
                          <SelectItem value="ms_teams">Microsoft Teams</SelectItem>
                          <SelectItem value="zoom">Zoom</SelectItem>
                          <SelectItem value="custom">Custom Link</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="meetingUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Meeting URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://meet.google.com/..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  disabled={createClassMutation.isPending}
                  className="w-full"
                >
                  {createClassMutation.isPending ? "Scheduling..." : "Schedule Class"}
                </Button>
              </form>
            </Form>
          </div>

          {/* List of Scheduled Classes */}
          <div className="space-y-4">
            <h3 className="font-semibold">Scheduled Classes</h3>
            {isLoading ? (
              <div>Loading schedules...</div>
            ) : classes.length === 0 ? (
              <p className="text-sm text-gray-600">No classes scheduled yet.</p>
            ) : (
              <div className="space-y-3">
                {classes.map((classSchedule: any) => (
                  <div
                    key={classSchedule.id}
                    className="border rounded-lg p-4 space-y-3 hover:bg-gray-50"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium">{classSchedule.title}</h4>
                        {classSchedule.description && (
                          <p className="text-sm text-gray-600 mt-1">
                            {classSchedule.description}
                          </p>
                        )}
                      </div>
                      {classSchedule.isCanceled && (
                        <Badge variant="destructive" className="ml-2">
                          Canceled
                        </Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                      <div>
                        <strong>Start:</strong>{" "}
                        {new Date(classSchedule.startTime).toLocaleString()}
                      </div>
                      <div>
                        <strong>End:</strong>{" "}
                        {new Date(classSchedule.endTime).toLocaleString()}
                      </div>
                      <div>
                        <strong>Timezone:</strong> {classSchedule.timeZone}
                      </div>
                      <div>
                        <strong>Platform:</strong>{" "}
                        {platformLabels[classSchedule.meetingPlatform] ||
                          classSchedule.meetingPlatform}
                      </div>
                    </div>
                    <a
                      href={classSchedule.meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm block"
                    >
                      {classSchedule.meetingUrl}
                    </a>
                    {!classSchedule.isCanceled && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          if (confirm("Are you sure you want to cancel this class?")) {
                            cancelClassMutation.mutate(classSchedule.id);
                          }
                        }}
                        disabled={cancelClassMutation.isPending}
                      >
                        <X className="w-4 h-4 mr-2" />
                        Cancel Class
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
