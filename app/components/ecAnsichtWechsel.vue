<template lang="pug">
//- Umschalter zwischen den beiden Ansichten der Veranstaltungen:
//- Liste (/veranstaltungen/) und Jahresplaner (/kalender).
v-btn-group(density="compact" variant="outlined" color="primary" divided)
  v-btn(
    to="/veranstaltungen/"
    :active="aktiv === 'liste'"
    :prepend-icon="mdiViewList") Liste
  v-btn(
    to="/kalender"
    :active="aktiv === 'kalender'"
    :prepend-icon="mdiCalendarMonth") Kalender
</template>

<script setup lang="ts">
import { mdiCalendarMonth, mdiViewList } from '@mdi/js'

defineProps<{ aktiv: 'liste' | 'kalender' }>()
</script>
