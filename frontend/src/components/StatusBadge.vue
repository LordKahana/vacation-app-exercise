<script setup lang="ts">
// The small square looks the same as that status does in the team calendar and in the balance.
import type { RequestStatus } from "@/types";

defineProps<{ status: RequestStatus }>();

const colors: Record<RequestStatus, string> = {
  pending: "bg-pending-stripes",
  approved: "bg-approved",
  rejected: "bg-destructive",
  cancelled: "border border-muted-foreground/60",
};
</script>

<template>
  <span class="inline-flex items-center gap-2 text-sm whitespace-nowrap capitalize">
    <span aria-hidden="true" class="size-3 rounded-[3px]" :class="colors[status]" />
    {{ status }}
  </span>
</template>
