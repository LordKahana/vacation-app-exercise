<script setup lang="ts">
// Tells the validator what approving a request means for its requester's allowance.
import { ref } from "vue";
import { api } from "@/api/client";
import LoadError from "@/components/LoadError.vue";
import { Skeleton } from "@/components/ui/skeleton";
import { countDays } from "@/dates";
import type { VacationCost } from "@/types";
import { useLoad } from "@/useLoad";

const props = defineProps<{ requestId: number; requesterName: string }>();

const cost = ref<VacationCost>();

const { errorMessage, reload } = useLoad(async () => {
  const { data } = await api.get(`/requests/${props.requestId}/cost`);
  cost.value = data;
});
</script>

<template>
  <LoadError v-if="errorMessage" :message="errorMessage" @retry="reload" />
  <Skeleton v-else-if="!cost" class="h-6" />
  <div v-else>
    <p v-for="{ year, left } in cost.years" :key="year">
      <strong v-if="left < 0" class="font-medium text-destructive">
        {{ countDays(-left) }} over {{ requesterName }}'s allowance for {{ year }}
      </strong>
      <template v-else>Leaves {{ requesterName }} {{ countDays(left) }} in {{ year }}</template>
    </p>
  </div>
</template>
