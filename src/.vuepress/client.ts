import { defineClientConfig } from "vuepress/client";
import { defineGiscusConfig } from "@vuepress/plugin-comment/client";
import AirportFilters from "./components/AirportFilters.vue";

export default defineClientConfig({
  enhance({ app, router }) {
    app.component("AirportFilters", AirportFilters);
    // This one page had a title-based Giscus thread before the yearly title
    // changed. Use the verified existing discussion number only on that page.
    if (typeof window !== "undefined") {
      defineGiscusConfig(() => ({
        repo: "ermaozi/pyjichang.com",
        repoId: "R_kgDONxKsOA",
        category: "Announcements",
        categoryId: "DIC_kwDONxKsOM4CmcQa",
        mapping: ["/scamvpn/汇总/", "/scamvpn/%E6%B1%87%E6%80%BB/"].includes(router.currentRoute.value.path)
          ? "number"
          : "title",
      }));
    }
  },
});
