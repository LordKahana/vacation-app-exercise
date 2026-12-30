<script setup lang="ts">
// The details of a vacation that was clicked in the team calendar.
import { computed } from "vue";
import DecisionButtons from "@/components/DecisionButtons.vue";
import RequestCost from "@/components/RequestCost.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import TeamOverlap from "@/components/TeamOverlap.vue";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { countDays, formatDate } from "@/dates";
import { store } from "@/store";
import type { TeamVacation } from "@/types";

const props = defineProps<{ vacation: TeamVacation }>();
defineEmits<{ close: []; decided: [] }>();

const user = store.state.auth.user!;
const isValidator = user.role === "validator";
const canDecide = computed(() => isValidator && props.vacation.status === "pending");
// Only the owner and validators may see the reason and the rest of the request.
const canOpenRequest = computed(() => isValidator || props.vacation.user.id === user.id);
</script>

<template>
  <Dialog open @update:open="$emit('close')">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle class="text-lg">{{ vacation.user.name }}</DialogTitle>
        <DialogDescription class="sr-only">Vacation details</DialogDescription>
        <StatusBadge :status="vacation.status" />
      </DialogHeader>

      <dl class="grid grid-cols-2 gap-4">
        <div>
          <dt class="text-muted-foreground">First day</dt>
          <dd class="font-medium">{{ formatDate(vacation.startDate) }}</dd>
        </div>
        <div>
          <dt class="text-muted-foreground">Last day</dt>
          <dd class="font-medium">{{ formatDate(vacation.endDate) }}</dd>
        </div>
        <div>
          <dt class="text-muted-foreground">Vacation days</dt>
          <dd class="font-medium">{{ countDays(vacation.workingDays) }}, without weekends</dd>
        </div>
      </dl>

      <template v-if="canDecide">
        <TeamOverlap :start-date="vacation.startDate" :end-date="vacation.endDate" :requester-id="vacation.user.id" />
        <RequestCost :request-id="vacation.id" :requester-name="vacation.user.name" />
      </template>

      <div v-if="canOpenRequest" class="flex flex-wrap justify-between gap-3 border-t pt-4">
        <DecisionButtons v-if="canDecide" :request-id="vacation.id" @decided="$emit('decided')" />
        <Button variant="outline" as-child>
          <RouterLink :to="`/requests/${vacation.id}`">Open request</RouterLink>
        </Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
