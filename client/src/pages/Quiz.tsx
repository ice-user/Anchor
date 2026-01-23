import { Layout } from "@/components/Layout";
import { useSubmitQuiz } from "@/hooks/use-quiz";
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ChevronRight, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { questions } from "@/lib/personality-test";

export default function Quiz() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const { mutate: submitQuiz, isPending } = useSubmitQuiz();
  const [, setLocation] = useLocation();

  const handleSelect = (optionValue: string) => {
    const newAnswers = [...answers];
    newAnswers[currentStep] = optionValue;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(curr => curr + 1);
    } else {
      submitQuiz(answers, {
        onSuccess: () => setLocation("/")
      });
    }
  };

  const progress = ((currentStep + 1) / questions.length) * 100;
  const currentQuestion = questions[currentStep];
  const isSelected = (optionValue: string) => answers[currentStep] === optionValue;
  const canProceed = !!answers[currentStep];

  return (
    <Layout>
      <div className="max-w-3xl mx-auto py-8 md:py-16">
        <div className="mb-12">
          <div className="flex justify-between text-sm font-medium text-slate-500 mb-4">
            <span>Question {currentStep + 1} of {questions.length}</span>
            <span>{Math.round(progress)}% Completed</span>
          </div>
          <Progress value={progress} className="h-3 bg-slate-100" />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-10 leading-tight">
              {currentQuestion.text}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
              {currentQuestion.options.map((option, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelect(option.value)}
                  className={cn(
                    "quiz-option group flex items-start gap-4",
                    isSelected(option.value) && "selected"
                  )}
                >
                  <div className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center mt-0.5 transition-colors",
                    isSelected(option.value) 
                      ? "border-primary bg-primary text-white" 
                      : "border-slate-300 group-hover:border-primary/50"
                  )}>
                    {isSelected(option.value) && <Check className="w-3.5 h-3.5" />}
                  </div>
                  <span className={cn(
                    "text-lg font-medium transition-colors",
                    isSelected(option.value) ? "text-primary-900" : "text-slate-600"
                  )}>
                    {option.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <Button 
                size="lg" 
                onClick={handleNext} 
                disabled={!canProceed || isPending}
                className="h-14 px-8 text-lg rounded-full shadow-lg hover:shadow-xl transition-all w-full md:w-auto"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    {currentStep === questions.length - 1 ? "Complete Quiz" : "Next Question"}
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Layout>
  );
}
