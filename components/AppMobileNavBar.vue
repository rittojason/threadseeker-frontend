<template>
  <div class="fixed bottom-0 left-0 right-0 h-12 bg-white/95 backdrop-blur-sm border-t border-gray-100 z-50 flex-shrink-0 md:hidden">
    <div class="flex justify-evenly items-center size-full">
      <NuxtLink
        v-for="item in navItems"
        :key="item.path"
        :to="localePath(item.path)"
        class="flex flex-col items-center justify-center"
        :class="{ 'text-primary font-medium': isActive(item.path), 'text-gray-400': !isActive(item.path) }"
      >
        <component
          :is="item.icon"
          class="size-6"
        />
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Home, Ticket } from "lucide-vue-next";

const navItems = [
  {
    path: "/",
    icon: Home
  },
  {
    path: "/events/kflow",
    icon: Ticket
  }
];
const localePath = useLocalePath();
const route = useRoute();

// Function to check if the current route matches the nav item path
const isActive = (path: string) => {
  const localizedPath = localePath(path);
  return route.path === localizedPath;
};
</script>
