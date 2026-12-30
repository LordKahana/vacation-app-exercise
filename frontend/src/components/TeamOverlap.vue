<script setup lang="ts">
import { ref } from "vue";
import { api } from "@/api/client";
import LoadError from "@/components/LoadError.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDates } from "@/dates";
import type { TeamVacation } from "@/types";
import { useLoad } from "@/useLoad";

const props = defineProps<{ startDate: string; endDate: string; requesterId: number }>();

const vacations = ref<TeamVacation[]>();

const { errorMessage, reload } = useLoad(async () => {
  const { data } = await api.get<TeamVacation[]>("/calendar", { params: { from: props.startDate, to: props.endDate } });
  vacations.value = data.filter(({ user }) => user.id !== props.requesterId);
});
</script>

<template>
  <LoadError v-if="errorMessage" :message="errorMessage" @retry="reload" />
  <Skeleton v-else-if="!vacations" class="h-12" />
  <p v-else-if="vacations.length === 0" class="text-sm text-muted-foreground">Nobody else is away on these dates.</p>
  <div v-else class="flex flex-col gap-2">
    <p class="font-medium">Also away on these dates</p>
    <ul class="flex flex-col gap-3">
      <li v-for="vacation in vacations" :key="vacation.id" class="flex items-center justify-between gap-3 text-sm">
        <div>
          <p>{{ vacation.user.name }}</p>
          <p class="text-muted-foreground">{{ formatDates(vacation) }}</p>
        </div>
        <StatusBadge :status="vacation.status" />
      </li>
    </ul>
  </div>
</template>
