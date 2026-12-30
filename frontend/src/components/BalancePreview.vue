<script setup lang="ts">
import { computed, ref } from "vue";
import { api } from "@/api/client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { countDays } from "@/dates";
import type { VacationCost } from "@/types";
import { useLoad } from "@/useLoad";

const props = defineProps<{ startDate: string; endDate: string; editedRequestId?: number }>();

const preview = ref<VacationCost>();

const { errorMessage } = useLoad(async () => {
  const { data } = await api.get("/balance/preview", { params: props });
  preview.value = data;
});

const yearsOverAllowance = computed(() => preview.value!.years.filter(({ left }) => left < 0));
</script>

<template>
  <!-- No "Try again" here: picking other dates loads it again, and these dates may simply break a rule. -->
  <Alert v-if="errorMessage" variant="destructive">
    <AlertDescription>{{ errorMessage }}</AlertDescription>
  </Alert>
  <Skeleton v-else-if="!preview" class="h-12" />
  <div v-else class="flex flex-col gap-3">
    <div>
      <p class="font-medium">{{ countDays(preview.workingDays) }} of vacation, without weekends</p>
      <p v-for="{ year, left } in preview.years" v-show="left >= 0" :key="year" class="text-sm text-muted-foreground">
        Leaves you {{ countDays(left) }} in {{ year }}
      </p>
    </div>
    <Alert v-for="{ year, left } in yearsOverAllowance" :key="year" class="border-pending-stripe bg-pending text-pending-foreground">
      <AlertDescription class="text-current">
        This is {{ countDays(-left) }} more than you have in {{ year }}. You can still send it, and your validator decides.
      </AlertDescription>
    </Alert>
  </div>
</template>
