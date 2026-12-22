import { defineClientConfig } from "vuepress/client";
import AirportFilters from "./components/AirportFilters.vue";

export default defineClientConfig({
  enhance({ app }) { app.component("AirportFilters", AirportFilters); },
});
