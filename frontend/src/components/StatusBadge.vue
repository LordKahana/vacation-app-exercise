<script setup lang="ts">
import { Badge } from "@/components/ui/badge";
import type { RequestStatus } from "@/types";

defineProps<{ status: RequestStatus }>();

const colors: Record<RequestStatus, string> = {
  pending: "bg-pending-stripes text-pending-foreground",
  approved: "bg-approved text-approved-foreground",
  rejected: "bg-destructive/10 text-destructive",
  cancelled: "bg-muted text-muted-foreground",
};
</script>

<template>
  <Badge class="h-6 px-2.5 capitalize" :class="colors[status]">{{ status }}</Badge>
</template>
