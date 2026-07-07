import { createFileRoute } from "@tanstack/react-router"
import { EditIcon, InfoIcon } from "lucide-react"
import * as Sentry from "@sentry/tanstackstart-react"
import { useSuspenseQuery } from "@tanstack/react-query"

import { CompositeComponent } from "@tanstack/react-start/rsc"

import {
  ContentBoxGroup,
  ContentBoxGroupAddon,
  ContentBoxGroupContent,
  ContentBoxGroupText,
} from "#/components/ui/content-box"
import { Button } from "#/components/ui/button"
import { getUserRSCQueryOptions } from "#/components/profile/rsc"

export const Route = createFileRoute("/_appLayout/profile/$username")({
  loader: ({ context, params }) => {
    Sentry.startSpan(
      { name: "loader /_appLayout/profile/$username", op: "function" },
      () => {
        return context.queryClient.ensureQueryData(
          getUserRSCQueryOptions(params.username)
        )
      }
    )
  },
  component: RouteComponent,
})

function RouteComponent() {
  const params = Route.useParams()
  const { data } = useSuspenseQuery(getUserRSCQueryOptions(params.username))

  return (
    <CompositeComponent
      src={data.src}
      editProfileButton={({ username }) => (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            console.log(username)
          }}
        >
          <Button type="submit" size="icon-sm" variant={"ghost"}>
            <EditIcon className="size-5" />
          </Button>
        </form>
      )}
    >
      <ContentBoxGroup>
        <ContentBoxGroupAddon align="block-start" className="border-b">
          <InfoIcon className="size-5" />
          <ContentBoxGroupText className="text-base">About</ContentBoxGroupText>
        </ContentBoxGroupAddon>
        <ContentBoxGroupContent>dasdas</ContentBoxGroupContent>
      </ContentBoxGroup>
    </CompositeComponent>
  )
}
