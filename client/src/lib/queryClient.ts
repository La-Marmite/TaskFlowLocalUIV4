import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        // Seulement traiter les clés qui sont des URLs API valides
        if (typeof queryKey[0] === 'string' && queryKey[0].startsWith('/api')) {
          const res = await fetch(queryKey[0] as string, {
            credentials: "include",
          });

          if (!res.ok) {
            const errorText = await res.text();
            throw new Error(`API Error ${res.status}: ${errorText}`);
          }
          return res.json();
        }
        
        // Pour les clés non-URL, on laisse les hooks spécifiques gérer via leur queryFn personnalisée
        // Cela évite les erreurs pour les clés comme ["setting", "ticket_logo"]
        return Promise.reject(new Error(`Clé de requête non-URL: ${JSON.stringify(queryKey)} - Utilisez une queryFn personnalisée`));
      },
      staleTime: 1000 * 60 * 5, // 1 minute
      refetchOnWindowFocus: true,
    },
    mutations: {
      onError: (error) => {
        console.error("Mutation error:", error);
      },
    },
  },
});