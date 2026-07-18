import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  Breadcrumbs,
  BreadcrumbsItem,
  BreadcrumbsSeparator,
} from "../components/ui/breadcrumbs";

const meta = {
  title: "UI/Breadcrumbs",
  component: Breadcrumbs,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Breadcrumbs>
      <BreadcrumbsItem>Home</BreadcrumbsItem>
      <BreadcrumbsSeparator />
      <BreadcrumbsItem>Collection</BreadcrumbsItem>
      <BreadcrumbsSeparator />
      <BreadcrumbsItem>Current Page</BreadcrumbsItem>
    </Breadcrumbs>
  ),
};

export const SingleItem: Story = {
  render: () => (
    <Breadcrumbs>
      <BreadcrumbsItem>Home</BreadcrumbsItem>
    </Breadcrumbs>
  ),
};

export const TwoItems: Story = {
  render: () => (
    <Breadcrumbs>
      <BreadcrumbsItem>Library</BreadcrumbsItem>
      <BreadcrumbsSeparator />
      <BreadcrumbsItem>Albums</BreadcrumbsItem>
    </Breadcrumbs>
  ),
};

export const CustomSeparator: Story = {
  render: () => (
    <Breadcrumbs>
      <BreadcrumbsItem>Home</BreadcrumbsItem>
      <BreadcrumbsSeparator>•</BreadcrumbsSeparator>
      <BreadcrumbsItem>Artists</BreadcrumbsItem>
      <BreadcrumbsSeparator>•</BreadcrumbsSeparator>
      <BreadcrumbsItem>Details</BreadcrumbsItem>
    </Breadcrumbs>
  ),
};

export const LongTrail: Story = {
  render: () => (
    <Breadcrumbs>
      <BreadcrumbsItem>Home</BreadcrumbsItem>
      <BreadcrumbsSeparator />
      <BreadcrumbsItem>Collection</BreadcrumbsItem>
      <BreadcrumbsSeparator />
      <BreadcrumbsItem>Artists</BreadcrumbsItem>
      <BreadcrumbsSeparator />
      <BreadcrumbsItem>Genre</BreadcrumbsItem>
      <BreadcrumbsSeparator />
      <BreadcrumbsItem>Album</BreadcrumbsItem>
    </Breadcrumbs>
  ),
};
