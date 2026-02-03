<template>
  <v-container class="fill-height">
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="6" lg="4">
        <v-card class="pa-6" elevation="8">
          <v-card-title class="text-h4 text-center mb-6">
            Sport<span class="text-primary">Unity</span>
          </v-card-title>

          <v-card-subtitle class="text-center mb-4">
            {{ isSignup ? 'Registrati' : 'Accedi' }}
          </v-card-subtitle>

          <v-form @submit.prevent="handleSubmit">
            <v-text-field
              v-model="firstName"
              label="Nome"
              prepend-icon="mdi-account"
              :rules="[rules.required]"
              required
            ></v-text-field>

            <v-text-field
              v-model="lastName"
              label="Cognome"
              prepend-icon="mdi-account"
              :rules="[rules.required]"
              required
            ></v-text-field>


            <v-text-field
              v-if="isSignup"
              v-model="email"
              label="Email"
              prepend-icon="mdi-email"
              type="email"
              :rules="isSignup ? [rules.required, rules.email] : []"
              required
            ></v-text-field>

            <v-select
              v-if="isSignup"
              v-model="role"
              :items="roles"
              label="Tipo Account"
              prepend-icon="mdi-account-group"
              :rules="[rules.required]"
              required
            ></v-select>

            <v-alert v-if="authStore.error" type="error" class="mb-4">
              {{ authStore.error }}
            </v-alert>

            <v-btn
              type="submit"
              color="primary"
              block
              size="large"
              :loading="authStore.isLoading"
              class="mb-4"
            >
              {{ isSignup ? 'Registrati' : 'Accedi' }}
            </v-btn>

            <v-btn
              @click="isSignup = !isSignup"
              variant="text"
              block
            >
              {{ isSignup ? 'Hai già un account? Accedi' : 'Non hai un account? Registrati' }}
            </v-btn>
          </v-form>

          <v-divider class="my-6"></v-divider>

          <v-card-text class="text-center text-caption text-grey">
            <strong>BETA:</strong> Autenticazione semplificata. In produzione useremo Supabase Auth.
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const isSignup = ref(false);
const firstName = ref('');
const lastName = ref('');
const email = ref('');
const role = ref<'participant' | 'organization'>('participant');

const roles = [
  { title: 'Partecipante', value: 'participant' },
  { title: 'Organizzazione', value: 'organization' },
];

const rules = {
  required: (value: string) => !!value || 'Campo obbligatorio',
  email: (value: string) => {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(value) || 'Email non valida';
  },
};

async function handleSubmit() {
  authStore.clearError();

  let success = false;

  if (isSignup.value) {
    if (!email.value) {
      authStore.error = 'Email è obbligatoria per la registrazione';
      return;
    }
    success = await authStore.signup(
      firstName.value,
      lastName.value,
      email.value,
      role.value
    );
  } else {
    success = await authStore.login(
      firstName.value,
      lastName.value
    );
  }

  if (success) {
    const redirect = route.query.redirect as string || '/';
    router.push(redirect);
  }
}
</script>
