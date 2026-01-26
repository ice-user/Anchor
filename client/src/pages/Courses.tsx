import { Layout } from "@/components/Layout";
import { useCourses, useUpdateProgress } from "@/hooks/use-courses";
import { useAuth } from "@/hooks/use-auth";
import { CourseCard } from "@/components/CourseCard";
import { Loader2, Search, Filter, Plus } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function Courses() {
  const { data: courses, isLoading } = useCourses();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { mutate: updateProgress, isPending: isUpdating } = useUpdateProgress();
  const [search, setSearch] = useState("");

  const handleProgress = (id: number, currentModules: number) => {
    updateProgress({ id, completedModules: currentModules + 1 });
  };

  const filteredCourses = courses?.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) || 
    c.description.toLowerCase().includes(search.toLowerCase())
  ) || [];

  if (isLoading) {
    return (
      <Layout>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-2">
              {user?.role === "creator" || user?.role === "admin" ? "Browse Courses" : "All Courses"}
            </h1>
            <p className="text-slate-500">
              {user?.role === "creator" || user?.role === "admin" 
                ? "Browse and enroll in courses"
                : "Expand your skills with our curated learning paths"}
            </p>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            {(user?.role === "creator" || user?.role === "admin") && (
              <Button onClick={() => navigate("/teacher")} className="gap-2">
                <Plus className="w-4 h-4" />
                Manage Courses
              </Button>
            )}
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input 
                placeholder="Search courses..." 
                className="pl-10 h-11 bg-white border-slate-200 rounded-xl"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600">
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </header>

        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <CourseCard 
                key={course.id} 
                course={course} 
                onProgress={handleProgress}
                isUpdating={isUpdating}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No courses found</h3>
            <p className="text-slate-500 max-w-sm mx-auto">
              We couldn't find any courses matching "{search}". Try adjusting your search terms.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
