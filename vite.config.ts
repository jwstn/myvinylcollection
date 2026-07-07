import { defineConfig } from "vite"
import { devtools } from "@tanstack/devtools-vite"

import { sentryTanstackStart } from "@sentry/tanstackstart-react/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"

import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react"
import babel from "@rolldown/plugin-babel"
import tailwindcss from "@tailwindcss/vite"
import rsc from "@vitejs/plugin-rsc"

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackStart({
      rsc: {
        enabled: true,
      },
    }),
    rsc(),
    viteReact(),
    babel({ presets: [reactCompilerPreset()] }),
    sentryTanstackStart({
      org: "jwstn-99",
      project: "myvinylcollection",
      authToken: process.env.SENTRY_AUTH_TOKEN!,
    }),
  ],
  // build: {
  //   rolldownOptions: {
  //     external: [
  //       "@vitejs/plugin-rsc/browser",
  //       "@vitejs/plugin-rsc/ssr",
  //       "@vitejs/plugin-rsc/rsc",
  //     ],
  //   },
  // },
})

export default config
