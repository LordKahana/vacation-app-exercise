<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import "vue-sonner/style.css";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";

const failedToOpen = ref(false);

// Happens when the user can't be loaded because the backend is down.
useRouter().onError(() => {
  failedToOpen.value = true;
});

function reload() {
  location.reload();
}
</script>

<template>
  <main v-if="failedToOpen" class="grid min-h-dvh place-content-center justify-items-center gap-2 p-6 text-center">
    <h1>Can't reach the server</h1>
    <p class="text-muted-foreground">It may be taking a short break of its own. Check that it's running, then try again.</p>
    <Button class="mt-4" @click="reload">Try again</Button>
  </main>
  <RouterView v-else />
  <Toaster position="bottom-right" />
</template>
