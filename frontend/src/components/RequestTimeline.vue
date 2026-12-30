<script setup lang="ts">
import { formatTime } from "@/dates";
import type { RequestAction, RequestEvent } from "@/types";

defineProps<{ events: RequestEvent[] }>();

const labels: Record<RequestAction, string> = {
  created: "sent the request",
  edited: "changed the request",
  approved: "approved it",
  rejected: "rejected it",
  cancelled: "cancelled it",
};

const colors: Record<RequestAction, string> = {
  created: "border-2 border-muted-foreground bg-background",
  edited: "border-2 border-muted-foreground bg-background",
  approved: "bg-approved",
  rejected: "bg-destructive",
  cancelled: "bg-muted-foreground",
};
</script>

<template>
  <ol>
    <!-- Each step draws the line down to the next one, so the last step has none. -->
    <li v-for="(event, index) in events" :key="event.id" class="relative flex gap-4 pb-6 last:pb-0">
      <span v-if="index < events.length - 1" aria-hidden="true" class="absolute top-3 left-[5px] h-full w-px bg-border" />
      <span aria-hidden="true" class="relative mt-1.5 size-3 shrink-0 rounded-full" :class="colors[event.action]" />
      <div>
        <p><strong class="font-medium">{{ event.actor.name }}</strong> {{ labels[event.action] }}</p>
        <time :datetime="event.createdAt" class="mt-0.5 block text-sm text-muted-foreground">{{ formatTime(event.createdAt) }}</time>
      </div>
    </li>
  </ol>
</template>
