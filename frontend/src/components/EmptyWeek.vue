<script setup lang="ts">
// The little picture above "nothing here" messages: a week with a few days off.
</script>

<template>
  <div aria-hidden="true" class="mb-3 flex gap-1.5">
    <span v-for="day in 7" :key="day" class="size-6 rounded-md" :class="day >= 3 && day <= 5 ? 'bg-approved' : 'bg-muted'" />
  </div>
</template>
