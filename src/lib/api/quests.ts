import {
  keepPreviousData,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { type QuestContent } from "@/types/quests";
import {
  clearQuestListCache,
  questDetailCacheKey,
  questListCacheKey,
  readQuestCache,
  removeQuestCache,
  writeQuestCache,
} from "@/lib/api/quest-cache";
import { API_URL, getAuthHeaders } from "@/lib/api/client";

const QUEST_STALE_TIME = 10 * 60 * 1000;
const QUEST_GC_TIME = 30 * 60 * 1000;

type QuestListResponse = {
  quests: QuestContent[];
  totalPages: number;
  page: number;
  total: number;
};

export type QuestListFilters = {
  weekNumber?: number;
  level?: string;
};

function mergeQuest(existing: QuestContent | undefined, patch: Partial<QuestContent>): QuestContent {
  const base = existing || ({ weekNumber: patch.weekNumber || 0, days: {} } as QuestContent);

  return {
    ...base,
    ...patch,
    days: {
      ...(base.days || {}),
      ...(patch.days || {}),
    },
  };
}

function updateQuestCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  weekNumber: number,
  quest: QuestContent,
) {
  queryClient.setQueryData(["quests", weekNumber], quest);
  writeQuestCache(questDetailCacheKey(weekNumber), quest);

  queryClient.setQueriesData<QuestListResponse>({ queryKey: ["quests"] }, (current) => {
    if (!current) return current;

    const quests = current.quests.map((item) =>
      item.weekNumber === weekNumber ? { ...item, ...quest } : item,
    );

    writeQuestCache(questListCacheKey(current.page, 20), { ...current, quests });
    return { ...current, quests };
  });
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function useQuests(
  page: number = 1,
  limit: number = 20,
  filters: QuestListFilters = {},
) {
  const cacheKey = questListCacheKey(page, limit);

  return useQuery({
    queryKey: ["quests", page, limit, filters],
    queryFn: async (): Promise<QuestListResponse> => {
      const res = await fetch(
        `${API_URL}/quests${buildQuery({
          page,
          limit,
          weekNumber: filters.weekNumber,
          level: filters.level,
        })}`,
        {
        headers: await getAuthHeaders(),
        },
      );
      if (!res.ok) throw new Error("Failed to fetch quests");

      const data = await res.json();
      const result: QuestListResponse = {
        quests: data.quests || [],
        totalPages: data.totalPages || 1,
        page: data.page || 1,
        total: data.total || 0,
      };

      // Only cache "unfiltered" lists in localStorage.
      if (!filters.weekNumber && !filters.level) {
        writeQuestCache(cacheKey, result);
      }
      return result;
    },
    initialData: () =>
      !filters.weekNumber && !filters.level
        ? readQuestCache<QuestListResponse>(cacheKey)
        : undefined,
    placeholderData: keepPreviousData,
    staleTime: QUEST_STALE_TIME,
    gcTime: QUEST_GC_TIME,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}

export function useQuest(weekNumber: number) {
  const cacheKey = questDetailCacheKey(weekNumber);

  return useQuery({
    queryKey: ["quests", weekNumber],
    queryFn: async (): Promise<QuestContent> => {
      const res = await fetch(`${API_URL}/quests/${weekNumber}`, {
        headers: await getAuthHeaders(),
      });
      if (!res.ok) throw new Error(`Failed to fetch quest ${weekNumber}`);

      const data = await res.json();
      writeQuestCache(cacheKey, data.quest);
      return data.quest;
    },
    initialData: () => readQuestCache<QuestContent>(cacheKey),
    enabled: !!weekNumber && !Number.isNaN(weekNumber),
    staleTime: QUEST_STALE_TIME,
    gcTime: QUEST_GC_TIME,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}

export function useRefreshQuest(weekNumber?: number) {
  const queryClient = useQueryClient();

  return async () => {
    if (weekNumber) {
      removeQuestCache(questDetailCacheKey(weekNumber));
      await queryClient.invalidateQueries({ queryKey: ["quests", weekNumber] });
    }

    clearQuestListCache();
    await queryClient.invalidateQueries({ queryKey: ["quests"] });
  };
}

export function useCreateQuest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newQuest: QuestContent) => {
      const res = await fetch(`${API_URL}/quests/${newQuest.weekNumber}`, {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify(newQuest),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        let errorMessage = errorData.error || "Failed to create quest";
        if (errorData.details) {
          errorMessage += ": " + JSON.stringify(errorData.details);
        }
        throw new Error(errorMessage);
      }

      return await res.json();
    },
    onSuccess: (_, newQuest) => {
      updateQuestCaches(queryClient, newQuest.weekNumber, newQuest);
      clearQuestListCache();
      queryClient.invalidateQueries({ queryKey: ["quests"], refetchType: "none" });
    },
  });
}

export function useUpdateQuest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      weekNumber,
      data,
    }: {
      weekNumber: number;
      data: Partial<QuestContent>;
    }) => {
      const res = await fetch(`${API_URL}/quests/${weekNumber}`, {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        let errorMessage = errorData.error || "Failed to update quest";
        if (errorData.details) {
          errorMessage += ": " + JSON.stringify(errorData.details);
        }
        throw new Error(errorMessage);
      }

      return await res.json();
    },
    onMutate: async ({ weekNumber, data }) => {
      await queryClient.cancelQueries({ queryKey: ["quests", weekNumber] });
      const previousQuest = queryClient.getQueryData<QuestContent>(["quests", weekNumber]);
      const optimisticQuest = mergeQuest(previousQuest, data);

      updateQuestCaches(queryClient, weekNumber, optimisticQuest);
      return { previousQuest, weekNumber };
    },
    onSuccess: (response, variables) => {
      const existing = queryClient.getQueryData<QuestContent>([
        "quests",
        variables.weekNumber,
      ]);
      const nextQuest = response?.quest
        ? mergeQuest(existing, response.quest)
        : existing;

      if (nextQuest) {
        updateQuestCaches(queryClient, variables.weekNumber, nextQuest);
      }

      if (
        variables.data.weekNumber &&
        variables.data.weekNumber !== variables.weekNumber
      ) {
        removeQuestCache(questDetailCacheKey(variables.weekNumber));
        queryClient.removeQueries({ queryKey: ["quests", variables.weekNumber] });
        if (nextQuest) {
          updateQuestCaches(queryClient, variables.data.weekNumber, nextQuest);
        }
      }

      clearQuestListCache();
    },
    onError: (_error, variables, context) => {
      if (context?.previousQuest) {
        updateQuestCaches(queryClient, variables.weekNumber, context.previousQuest);
      }
    },
  });
}

export function useDeleteQuest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (weekNumber: number) => {
      const res = await fetch(`${API_URL}/quests/${weekNumber}`, {
        method: "DELETE",
        headers: await getAuthHeaders(),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to delete quest");
      }

      return await res.json();
    },
    onSuccess: (_, weekNumber) => {
      removeQuestCache(questDetailCacheKey(weekNumber));
      queryClient.removeQueries({ queryKey: ["quests", weekNumber] });
      clearQuestListCache();
      queryClient.invalidateQueries({ queryKey: ["quests"], refetchType: "active" });
    },
  });
}
