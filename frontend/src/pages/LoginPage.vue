<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getErrorMessage } from "@/api/client";
import AppLogo from "@/components/AppLogo.vue";
import LoginPicture from "@/components/LoginPicture.vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { store } from "@/store";

const route = useRoute();
const router = useRouter();

const email = ref("");
const password = ref("");
const errorMessage = ref("");
const isLoading = ref(false);

async function logIn() {
  errorMessage.value = "";
  isLoading.value = true;
  try {
    await store.dispatch("auth/logIn", { email: email.value, password: password.value });
    // Back to the page that sent the user here, if there was one.
    await router.push(route.query.redirect?.toString() ?? "/");
  } catch (error) {
    errorMessage.value = getErrorMessage(error);
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="grid min-h-dvh lg:grid-cols-[minmax(26rem,2fr)_3fr]">
    <main class="flex flex-col bg-card px-6 py-8 sm:px-12">
      <AppLogo />

      <form class="m-auto flex w-full max-w-sm flex-col gap-8 py-10" @submit.prevent="logIn">
        <div class="flex flex-col gap-2">
          <h1 class="text-3xl font-semibold tracking-tight">Log in</h1>
          <p class="text-muted-foreground">Plan your time off and see when your team is away.</p>
        </div>

        <Alert v-if="errorMessage" variant="destructive">
          <AlertDescription>{{ errorMessage }}</AlertDescription>
        </Alert>

        <FieldGroup>
          <Field>
            <FieldLabel for="email">Email</FieldLabel>
            <Input id="email" v-model="email" type="email" autocomplete="username" required autofocus />
          </Field>
          <Field>
            <FieldLabel for="password">Password</FieldLabel>
            <Input id="password" v-model="password" type="password" autocomplete="current-password" required />
          </Field>
          <Button type="submit" size="lg" :disabled="isLoading">
            <Spinner v-if="isLoading" data-icon="inline-start" />
            Log in
          </Button>
        </FieldGroup>
      </form>
    </main>

    <LoginPicture class="hidden lg:flex" />
  </div>
</template>
