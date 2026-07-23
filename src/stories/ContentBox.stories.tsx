import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { PlusIcon, SearchIcon, XIcon } from "lucide-react";
import {
  ContentBoxGroup,
  ContentBoxGroupAddon,
  ContentBoxGroupButton,
  ContentBoxGroupContent,
  ContentBoxGroupText,
} from "../components/ui/content-box";

const meta = {
  title: "UI/ContentBox",
  component: ContentBoxGroup,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof ContentBoxGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ContentBoxGroup className="w-[400px]">
      <ContentBoxGroupContent>
        <p className="text-sm text-muted-foreground">
          Default content box group
        </p>
      </ContentBoxGroupContent>
    </ContentBoxGroup>
  ),
};

export const InlineStartAddon: Story = {
  render: () => (
    <ContentBoxGroup className="w-[400px]">
      <ContentBoxGroupAddon align="inline-start">
        <ContentBoxGroupButton render={<button type="button" />}>
          <PlusIcon />
        </ContentBoxGroupButton>
      </ContentBoxGroupAddon>
      <ContentBoxGroupContent>
        <input
          type="text"
          placeholder="Enter value..."
          className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </ContentBoxGroupContent>
    </ContentBoxGroup>
  ),
};

export const InlineEndAddon: Story = {
  render: () => (
    <ContentBoxGroup className="w-[400px]">
      <ContentBoxGroupContent>
        <input
          type="text"
          placeholder="Search..."
          className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </ContentBoxGroupContent>
      <ContentBoxGroupAddon align="inline-end">
        <ContentBoxGroupButton render={<button type="button" />}>
          <SearchIcon />
        </ContentBoxGroupButton>
        <ContentBoxGroupButton render={<button type="button" />}>
          <XIcon />
        </ContentBoxGroupButton>
      </ContentBoxGroupAddon>
    </ContentBoxGroup>
  ),
};

export const BlockStartAddon: Story = {
  render: () => (
    <ContentBoxGroup className="w-[400px]">
      <ContentBoxGroupAddon align="block-start">
        <ContentBoxGroupText>
          <SearchIcon /> Block start addon
        </ContentBoxGroupText>
      </ContentBoxGroupAddon>
      <ContentBoxGroupContent>
        <p className="text-sm text-muted-foreground">
          Content area below the addon
        </p>
      </ContentBoxGroupContent>
    </ContentBoxGroup>
  ),
};

export const BlockEndAddon: Story = {
  render: () => (
    <ContentBoxGroup className="w-[400px]">
      <ContentBoxGroupContent>
        <p className="text-sm text-muted-foreground">
          Content area above the addon
        </p>
      </ContentBoxGroupContent>
      <ContentBoxGroupAddon align="block-end">
        <ContentBoxGroupText>Block end addon</ContentBoxGroupText>
      </ContentBoxGroupAddon>
    </ContentBoxGroup>
  ),
};

export const ButtonSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-3 w-[400px]">
      <ContentBoxGroup>
        <ContentBoxGroupAddon align="inline-start">
          <ContentBoxGroupButton size="xs" render={<button type="button" />}>
            <PlusIcon /> Extra Small
          </ContentBoxGroupButton>
        </ContentBoxGroupAddon>
        <ContentBoxGroupContent>
          <p className="text-sm text-muted-foreground">xs button size</p>
        </ContentBoxGroupContent>
      </ContentBoxGroup>

      <ContentBoxGroup>
        <ContentBoxGroupAddon align="inline-start">
          <ContentBoxGroupButton size="sm" render={<button type="button" />}>
            <PlusIcon /> Small
          </ContentBoxGroupButton>
        </ContentBoxGroupAddon>
        <ContentBoxGroupContent>
          <p className="text-sm text-muted-foreground">sm button size</p>
        </ContentBoxGroupContent>
      </ContentBoxGroup>

      <ContentBoxGroup>
        <ContentBoxGroupAddon align="inline-start">
          <ContentBoxGroupButton
            size="icon-xs"
            render={<button type="button" />}
          >
            <PlusIcon />
          </ContentBoxGroupButton>
        </ContentBoxGroupAddon>
        <ContentBoxGroupContent>
          <p className="text-sm text-muted-foreground">icon-xs button size</p>
        </ContentBoxGroupContent>
      </ContentBoxGroup>

      <ContentBoxGroup>
        <ContentBoxGroupAddon align="inline-start">
          <ContentBoxGroupButton
            size="icon-sm"
            render={<button type="button" />}
          >
            <PlusIcon />
          </ContentBoxGroupButton>
        </ContentBoxGroupAddon>
        <ContentBoxGroupContent>
          <p className="text-sm text-muted-foreground">icon-sm button size</p>
        </ContentBoxGroupContent>
      </ContentBoxGroup>
    </div>
  ),
};
