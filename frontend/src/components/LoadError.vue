<script setup lang="ts">
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

defineProps<{ message: string }>();
defineEmits<{ retry: [] }>();
</script>

<template>
  <Alert variant="destructive" class="flex items-center justify-between gap-4">
    <AlertDescription>{{ message }}</AlertDescription>
    <Button variant="outline" size="sm" @click="$emit('retry')">Try again</Button>
  </Alert>
</template>
