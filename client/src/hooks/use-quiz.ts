import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type QuizResult } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useQuizResult() {
  return useQuery({
    queryKey: [api.quiz.getLastResult.path],
    queryFn: async () => {
      const res = await fetch(api.quiz.getLastResult.path);
      if (!res.ok) throw new Error("Failed to fetch result");
      const data = await res.json();
      // Handle null result explicitly
      if (data === null) return null;
      return api.quiz.getLastResult.responses[200].parse(data);
    },
  });
}

export function useSubmitQuiz() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (answers: string[]) => {
      const payload = { answers };
      const res = await fetch(api.quiz.submit.path, {
        method: api.quiz.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to submit quiz");
      }

      return api.quiz.submit.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.quiz.getLastResult.path], data);
      toast({
        title: "Quiz Completed!",
        description: `You are a ${data.personalityType}`,
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Submission failed",
        description: error.message,
      });
    },
  });
}
