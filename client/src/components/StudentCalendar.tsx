import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft,
  ChevronRight,
  Video,
  Copy,
  ExternalLink,
} from "lucide-react";

type ClassSchedule = {
  id: number;
  title: string;
  courseName: string;
  description?: string;
  startTime: string;
  endTime: string;
  timeZone: string;
  meetingPlatform: string;
  meetingUrl: string;
  isCanceled: boolean;
};

const platformIcons: Record<string, string> = {
  google_meet: "🔴",
  ms_teams: "📱",
  zoom: "🎥",
  custom: "🔗",
};

const platformLabels: Record<string, string> = {
  google_meet: "Google Meet",
  ms_teams: "Microsoft Teams",
  zoom: "Zoom",
  custom: "Custom Link",
};

export function StudentCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<"month" | "week" | "day">("month");
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Fetch student's class schedules
  const { data: classes = [], isLoading } = useQuery({
    queryKey: ["studentClasses"],
    queryFn: async () => {
      const res = await fetch(api.classSchedules.studentClasses.path);
      if (!res.ok) throw new Error("Failed to fetch classes");
      return res.json();
    },
  });

  // Helper functions for date handling
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  const getClassesForDate = (date: Date) => {
    return classes.filter((cls: ClassSchedule) => {
      const classDate = new Date(cls.startTime);
      return isSameDay(classDate, date);
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const monthDays = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const monthDayArray = [];

  for (let i = 0; i < firstDay; i++) {
    monthDayArray.push(null);
  }

  for (let i = 1; i <= monthDays; i++) {
    monthDayArray.push(
      new Date(currentDate.getFullYear(), currentDate.getMonth(), i)
    );
  }

  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  // Week view calculation
  const getWeekDays = () => {
    const start = new Date(selectedDate);
    start.setDate(start.getDate() - start.getDay());
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(start);
      day.setDate(day.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const weekDays = getWeekDays();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Classes</h1>
        <p className="text-gray-600 mt-1">
          View all your scheduled classes in one place
        </p>
      </div>

      <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)}>
        <TabsList>
          <TabsTrigger value="month">Month</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
          <TabsTrigger value="day">Day</TabsTrigger>
        </TabsList>

        {/* Month View */}
        <TabsContent value="month" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle>{monthName}</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newDate = new Date(currentDate);
                      newDate.setMonth(newDate.getMonth() - 1);
                      setCurrentDate(newDate);
                    }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentDate(new Date())}
                  >
                    Today
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newDate = new Date(currentDate);
                      newDate.setMonth(newDate.getMonth() + 1);
                      setCurrentDate(newDate);
                    }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} className="text-center font-semibold text-sm p-2">
                    {day}
                  </div>
                ))}
                {monthDayArray.map((day, idx) => (
                  <div
                    key={idx}
                    className={`min-h-24 p-2 border rounded-lg text-sm ${
                      day ? "bg-white cursor-pointer hover:bg-gray-50" : "bg-gray-50"
                    } ${
                      day && isSameDay(day, new Date())
                        ? "border-blue-500 bg-blue-50"
                        : ""
                    }`}
                    onClick={() => day && setSelectedDate(day)}
                  >
                    {day && (
                      <>
                        <p className="font-semibold">{day.getDate()}</p>
                        {getClassesForDate(day).length > 0 && (
                          <div className="mt-1 space-y-1">
                            {getClassesForDate(day).slice(0, 2).map((cls: ClassSchedule) => (
                              <div
                                key={cls.id}
                                className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs truncate"
                              >
                                {cls.title}
                              </div>
                            ))}
                            {getClassesForDate(day).length > 2 && (
                              <div className="text-xs text-gray-600">
                                +{getClassesForDate(day).length - 2} more
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Week View */}
        <TabsContent value="week" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle>
                  Week of {weekDays[0].toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })} - {weekDays[6].toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newDate = new Date(selectedDate);
                      newDate.setDate(newDate.getDate() - 7);
                      setSelectedDate(newDate);
                    }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedDate(new Date())}
                  >
                    Today
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newDate = new Date(selectedDate);
                      newDate.setDate(newDate.getDate() + 7);
                      setSelectedDate(newDate);
                    }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day) => (
                  <div key={day.toISOString()} className="space-y-2">
                    <div className="text-center font-semibold">
                      <p>{day.toLocaleDateString("en-US", { weekday: "short" })}</p>
                      <p
                        className={`text-lg ${
                          isSameDay(day, new Date())
                            ? "text-blue-600 font-bold"
                            : ""
                        }`}
                      >
                        {day.getDate()}
                      </p>
                    </div>
                    <div className="space-y-2 min-h-64">
                      {getClassesForDate(day).length > 0 ? (
                        getClassesForDate(day).map((cls: ClassSchedule) => (
                          <ClassCard key={cls.id} classSchedule={cls} />
                        ))
                      ) : (
                        <div className="text-xs text-gray-500 text-center py-8">
                          No classes
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Day View */}
        <TabsContent value="day" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle>
                  {selectedDate.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newDate = new Date(selectedDate);
                      newDate.setDate(newDate.getDate() - 1);
                      setSelectedDate(newDate);
                    }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedDate(new Date())}
                  >
                    Today
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newDate = new Date(selectedDate);
                      newDate.setDate(newDate.getDate() + 1);
                      setSelectedDate(newDate);
                    }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {getClassesForDate(selectedDate).length > 0 ? (
                <div className="space-y-3">
                  {getClassesForDate(selectedDate).map((cls: ClassSchedule) => (
                    <ClassCard key={cls.id} classSchedule={cls} expanded />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-600">
                  <Video className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No classes scheduled for this day</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Upcoming Classes */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Classes</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div>Loading classes...</div>
          ) : classes.length === 0 ? (
            <p className="text-gray-600">
              You haven't enrolled in any courses yet. Browse available courses to get started!
            </p>
          ) : (
            <div className="space-y-3">
              {classes
                .filter((cls: ClassSchedule) => !cls.isCanceled)
                .sort(
                  (a: ClassSchedule, b: ClassSchedule) =>
                    new Date(a.startTime).getTime() -
                    new Date(b.startTime).getTime()
                )
                .slice(0, 5)
                .map((cls: ClassSchedule) => (
                  <ClassCard key={cls.id} classSchedule={cls} />
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ClassCard({
  classSchedule,
  expanded = false,
}: {
  classSchedule: ClassSchedule;
  expanded?: boolean;
}) {
  const startTime = new Date(classSchedule.startTime);
  const endTime = new Date(classSchedule.endTime);
  const now = new Date();
  const isUpcoming = startTime > now;
  const isOngoing = startTime <= now && endTime > now;

  return (
    <div
      className={`p-4 border rounded-lg ${
        classSchedule.isCanceled
          ? "bg-red-50 border-red-200"
          : isOngoing
            ? "bg-green-50 border-green-500"
            : "bg-blue-50 border-blue-200 hover:shadow-md transition-shadow"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">{classSchedule.title}</h3>
            {classSchedule.isCanceled && (
              <Badge variant="destructive">Canceled</Badge>
            )}
            {isOngoing && <Badge className="bg-green-600">Ongoing</Badge>}
            {isUpcoming && <Badge className="bg-blue-600">Upcoming</Badge>}
          </div>

          <p className="text-sm text-gray-700">{classSchedule.courseName}</p>

          <div className="text-sm space-y-1 text-gray-600">
            <p>
              📅{" "}
              {startTime.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
            <p>
              🕐 {formatTime(classSchedule.startTime)} -{" "}
              {formatTime(classSchedule.endTime)}
            </p>
            <p>
              {platformIcons[classSchedule.meetingPlatform] || "🌐"}{" "}
              {platformLabels[classSchedule.meetingPlatform] ||
                classSchedule.meetingPlatform}
            </p>
            {classSchedule.timeZone && (
              <p>⏰ {classSchedule.timeZone}</p>
            )}
          </div>

          {expanded && classSchedule.description && (
            <div className="mt-3 p-3 bg-white rounded border">
              <p className="text-sm">{classSchedule.description}</p>
            </div>
          )}
        </div>

        {!classSchedule.isCanceled && (
          <Button
            asChild
            className="gap-2 whitespace-nowrap"
            variant={isOngoing ? "default" : "outline"}
          >
            <a
              href={classSchedule.meetingUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {isOngoing ? (
                <>
                  <Video className="w-4 h-4" />
                  Join Now
                </>
              ) : (
                <>
                  <ExternalLink className="w-4 h-4" />
                  Open
                </>
              )}
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}

function formatTime(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
