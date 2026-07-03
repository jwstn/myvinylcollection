import {
  ContentBoxGroup,
  ContentBoxGroupAddon,
  ContentBoxGroupButton,
  ContentBoxGroupContent,
  ContentBoxGroupText,
} from "#/components/ui/content-box"
import { createFileRoute } from "@tanstack/react-router"
import { EditIcon, InfoIcon } from "lucide-react"

export const Route = createFileRoute("/_appLayout/profile")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="size-full flex flex-col space-y-4">
      <div className="w-full min-h-64 h-64 relative">
        <div className="w-full h-1/2 bg-secondary"></div>
        <div className="w-full h-1/2 bg-primary"></div>
        <div className="absolute rounded-full size-40 left-1/2 border-4 top-1/2 -translate-y-1/2 -translate-x-1/2"></div>
      </div>

      <ContentBoxGroup>
        <ContentBoxGroupContent>dasdas</ContentBoxGroupContent>
        <ContentBoxGroupAddon align="block-start" className="border-b">
          <InfoIcon className="size-5" />
          <ContentBoxGroupText className="text-base">About</ContentBoxGroupText>
          <ContentBoxGroupButton
            className="ml-auto cursor-pointer"
            variant="ghost"
            size="icon-sm"
          >
            <EditIcon className="size-5" />
          </ContentBoxGroupButton>
        </ContentBoxGroupAddon>
      </ContentBoxGroup>
    </div>
  )
}
