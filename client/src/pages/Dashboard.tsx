import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth.tsx";
import { useQuizResult } from "@/hooks/use-quiz";
import { useCourses, useUpdateProgress } from "@/hooks/use-courses";
import { CourseCard } from "@/components/CourseCard";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, Sparkles, Trophy , PlayCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: result, isLoading: resultLoading } = useQuizResult();
  const { data: courses, isLoading: coursesLoading } = useCourses();
  const { mutate: updateProgress, isPending: isUpdating } = useUpdateProgress();

  const handleProgress = (id: number, currentModules: number) => {
    updateProgress({ id, completedModules: currentModules + 1 });
  };

  if (resultLoading || coursesLoading) {
    return (
      <Layout>
        <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
          <p className="text-slate-500 font-medium animate-pulse">Loading your dashboard...</p>
        </div>
      </Layout>
    );
  }

  // Empty state: User hasn't taken the quiz
  if (!result) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto text-center py-20">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
            <Sparkles className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6">
            Discover Your Potential
          </h1>
          <p className="text-xl text-slate-500 mb-10 leading-relaxed">
            Take our personality assessment to unlock personalized course recommendations and understand your learning style better.
          </p>
          <Link href="/quiz">
            <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:-translate-y-1">
              Start Assessment <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  // Main Dashboard View
  const recommendedCourses = courses?.slice(0, 3) || [];
  const activeCourses = courses?.filter(c => c.progress > 0 && !c.isCompleted) || [];

  return (
    <Layout>
      <div className="space-y-12">
        {/* Welcome / Result Section */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 text-white p-8 md:p-12 shadow-2xl">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-sm font-medium mb-6 border border-white/10">
              <Sparkles className="w-4 h-4" />
              Your Personality Profile
            </div>
            
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 tracking-tight">
              You are a <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300">{result.personalityType}</span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-300 leading-relaxed mb-8 max-w-2xl">
              {result.description}
            </p>

            <div className="flex flex-wrap gap-3">
              {result.traits?.map((trait, i) => (
                <span 
                  key={i} 
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/90 font-medium backdrop-blur-sm"
                >
                  #{trait}
                </span>
              ))}
            </div>
          </div>
          
          {/* Decorative Background Elements */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-purple-500/20 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/4" />
        </section>

        {/* Continue Learning Section (only if active courses exist) */}
        {activeCourses.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                  <PlayCircle className="w-6 h-6" />
                </div>
                Continue Learning
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeCourses.map((course) => (
                <CourseCard 
                  key={course.id} 
                  course={course} 
                  onProgress={handleProgress}
                  isUpdating={isUpdating}
                />
              ))}
            </div>
          </section>
        )}

        {/* Recommended Courses Section */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                <Trophy className="w-6 h-6" />
              </div>
              Recommended for You
            </h2>
            <div className="flex items-center gap-4">
              {(user?.role === "admin" || user?.role === "creator") && (
                <Link href="/create-course">
                  <Button variant="outline">Create Course</Button>
                </Link>
              )}
              <Link href="/courses" className="text-primary font-medium hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendedCourses.map((course) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <CourseCard 
                  course={course} 
                  onProgress={handleProgress}
                  isUpdating={isUpdating}
                />
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}
