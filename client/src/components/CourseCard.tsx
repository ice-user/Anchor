import { Course } from "@shared/schema";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { PlayCircle, CheckCircle, BookOpen, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";

interface CourseCardProps {
  course: Course & { progress?: number; isCompleted?: boolean };
  onProgress?: (id: number, currentModules: number) => void;
  isUpdating?: boolean;
  isEnrollmentCard?: boolean;
}

export function CourseCard({ 
  course, 
  onProgress, 
  isUpdating,
  isEnrollmentCard = false
}: CourseCardProps) {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  
  const percentage = course.progress ? Math.round((course.progress / course.totalModules) * 100) : 0;

  if (isEnrollmentCard) {
    return (
      <div className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 overflow-hidden flex flex-col h-full">
        {/* Course Image Area */}
        <div className="h-40 bg-slate-100 relative overflow-hidden">
          {course.thumbnailUrl ? (
            <img 
              src={course.thumbnailUrl} 
              alt={course.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
              <BookOpen className="w-12 h-12 text-primary/20" />
            </div>
          )}
        </div>

        <div className="p-6 flex flex-col flex-1">
          <h3 className="text-xl font-display font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors">
            {course.title}
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed mb-6 line-clamp-3 flex-1">
            {course.description}
          </p>

          <div className="space-y-3">
            <Button
              className="w-full rounded-lg font-semibold gap-2"
              onClick={() => navigate(`/courses/${course.id}`)}
            >
              {user ? (
                <>
                  <LogIn className="w-4 h-4" />
                  View & Enroll
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In to Enroll
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 overflow-hidden flex flex-col h-full">
      {/* Course Image Area */}
      <div className="h-40 bg-slate-100 relative overflow-hidden">
        {course.thumbnailUrl ? (
          <img 
            src={course.thumbnailUrl} 
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
            <BookOpen className="w-12 h-12 text-primary/20" />
          </div>
        )}
        
        {course.isCompleted && (
          <div className="absolute top-4 right-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            COMPLETED
          </div>
        )}
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="text-xl font-display font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors">
          {course.title}
        </h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-6 line-clamp-2 flex-1">
          {course.description}
        </p>

        <div className="space-y-4">
          <div className="flex justify-between items-end text-sm">
            <span className="font-medium text-slate-700">Progress</span>
            <span className="text-primary font-bold">{percentage}%</span>
          </div>
          
          <Progress value={percentage} className="h-2 bg-slate-100" />
          
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-400 font-medium">
              {course.progress} / {course.totalModules} Modules
            </span>
            
            <Button
              size="sm"
              disabled={isUpdating || course.isCompleted}
              onClick={() => onProgress && onProgress(course.id, course.progress || 0)}
              className={cn(
                "rounded-lg font-semibold transition-all duration-300",
                course.isCompleted 
                  ? "bg-green-50 text-green-600 hover:bg-green-100 shadow-none border border-green-200"
                  : "bg-white text-primary border border-primary/20 hover:bg-primary hover:text-white shadow-sm hover:shadow-primary/25"
              )}
            >
              {course.isCompleted ? (
                "Review"
              ) : (
                <>
                  {course.progress === 0 ? "Start" : "Continue"}
                  <PlayCircle className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
