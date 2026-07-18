import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
} from "../components/ui/empty";
import { Button } from "../components/ui/button";
import { InboxIcon, SearchIcon } from "lucide-react";

const meta = {
  title: "UI/Empty",
  component: Empty,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Empty>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Empty className="w-[400px]">
      <EmptyHeader>
        <EmptyTitle>No results found</EmptyTitle>
        <EmptyDescription>
          Try adjusting your search or filter to find what you are looking for.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <Empty className="w-[400px]">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <InboxIcon />
        </EmptyMedia>
        <EmptyTitle>Your inbox is empty</EmptyTitle>
        <EmptyDescription>
          Messages and notifications will appear here.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};

export const WithContent: Story = {
  render: () => (
    <Empty className="w-[400px]">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <InboxIcon />
        </EmptyMedia>
        <EmptyTitle>No albums yet</EmptyTitle>
        <EmptyDescription>
          Start building your vinyl collection by adding your first album.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Add Album</Button>
      </EmptyContent>
    </Empty>
  ),
};

export const WithDefaultMedia: Story = {
  render: () => (
    <Empty className="w-[400px]">
      <EmptyHeader>
        <EmptyMedia>
          <SearchIcon className="size-8" />
        </EmptyMedia>
        <EmptyTitle>No search results</EmptyTitle>
        <EmptyDescription>
          No items match your current search query.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};

export const ContentOnly: Story = {
  render: () => (
    <Empty className="w-[400px]">
      <EmptyContent>
        <Button variant="outline">Browse Collection</Button>
      </EmptyContent>
    </Empty>
  ),
};

export const WithLinkDescription: Story = {
  render: () => (
    <Empty className="w-[400px]">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <InboxIcon />
        </EmptyMedia>
        <EmptyTitle>No new messages</EmptyTitle>
        <EmptyDescription>
          You are all caught up! Check back later for new messages or visit your{" "}
          <a href="#">settings</a> to configure notifications.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};
