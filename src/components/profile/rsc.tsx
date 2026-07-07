import * as React from "react"

import { createServerFn } from "@tanstack/react-start"
import { queryOptions } from "@tanstack/react-query"

import * as z from "zod"

import { getUserFn } from "#/queries/user/server-fn"
import { createCompositeComponent } from "@tanstack/react-start/rsc"

const getUserProfileRsc = createServerFn()
  .validator(
    z.object({
      username: z.string(),
    })
  )
  .handler(async ({ data }) => {
    const [user] = await getUserFn({ data: { username: data.username } })
    const src = await createCompositeComponent(
      (props: {
        children?: React.ReactNode
        editProfileButton: (data: { username: string }) => React.ReactNode
      }) => (
        <div className="size-full flex flex-col space-y-4 mt-4">
          <div className="inline-flex items-center justify-between">
            <span className="text-2xl text-primary-foreground font-medium">
              {user.name}
            </span>
            {props.editProfileButton?.({
              username: user.name,
            })}
          </div>

          <div className="w-full min-h-64 h-64 relative">
            <div className="w-full h-1/2 bg-secondary"></div>
            <div className="w-full h-1/2 bg-primary"></div>
            <div className="absolute rounded-full size-40 left-1/2 border-4 top-1/2 -translate-y-1/2 -translate-x-1/2">
              {user.image && <img src={user.image} className="size-full" />}
            </div>
          </div>

          {props.children}
        </div>
      )
    )
    return { src }
  })

export function getUserRSCQueryOptions(username: string) {
  return queryOptions({
    queryKey: ["user-rsc", username],
    queryFn: () => getUserProfileRsc({ data: { username } }),
    structuralSharing: false,
    staleTime: 5 * 60 * 1000,
  })
}
