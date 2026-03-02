import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

export function useIdentifyImage() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (base64Image: string) => {
      // Validate input payload locally before sending
      const payload = api.identifications.create.input.parse({ image: base64Image });

      const res = await fetch(api.identifications.create.path, {
        method: api.identifications.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });

      if (!res.ok) {
        let errorMessage = "Failed to identify image";
        try {
          const errorData = await res.json();
          if (res.status === 400) {
            const parsedError = api.identifications.create.responses[400].parse(errorData);
            errorMessage = parsedError.message;
          } else if (res.status === 500) {
            const parsedError = api.identifications.create.responses[500].parse(errorData);
            errorMessage = parsedError.message;
          }
        } catch (e) {
          // Fallback if parsing fails
          errorMessage = res.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await res.json();
      return api.identifications.create.responses[200].parse(data);
    },
    onError: (error) => {
      toast({
        title: "Identification Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
