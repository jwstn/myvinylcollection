import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Button } from "../components/ui/button";
import {
  InboxItem,
  InboxItemActions,
  InboxItemAvatar,
  InboxItemContent,
  InboxItemDescription,
  InboxItemFooter,
  InboxItemHeader,
  InboxItemLink,
  InboxItemTime,
  InboxItemTitle,
} from "../components/ui/inbox-item";

const meta = {
  title: "UI/InboxItem",
  component: InboxItem,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof InboxItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <InboxItem className="w-[400px]">
      <InboxItemAvatar>JD</InboxItemAvatar>
      <InboxItemContent>
        <InboxItemHeader>
          <InboxItemTitle>New album added to your collection</InboxItemTitle>
        </InboxItemHeader>
        <InboxItemDescription>
          Abbey Road by The Beatles has been added to your vinyl collection.
        </InboxItemDescription>
      </InboxItemContent>
    </InboxItem>
  ),
};

export const WithFooter: Story = {
  render: () => (
    <InboxItem className="w-[400px]">
      <InboxItemAvatar>AB</InboxItemAvatar>
      <InboxItemContent>
        <InboxItemHeader>
          <InboxItemTitle>Collection milestone reached</InboxItemTitle>
        </InboxItemHeader>
        <InboxItemDescription>
          You now have over 100 albums in your collection. Congrats!
        </InboxItemDescription>
        <InboxItemFooter>
          <InboxItemTime date="Jul 15" time="2:30 PM" />
          <InboxItemActions>
            <Button variant="outline" size="icon-sm">
              <svg
                className="size-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="1" />
                <circle cx="19" cy="12" r="1" />
                <circle cx="5" cy="12" r="1" />
              </svg>
            </Button>
          </InboxItemActions>
        </InboxItemFooter>
      </InboxItemContent>
    </InboxItem>
  ),
};

export const WithLink: Story = {
  render: () => (
    <InboxItem className="w-[400px]">
      <InboxItemAvatar>LM</InboxItemAvatar>
      <InboxItemContent>
        <InboxItemHeader>
          <InboxItemTitle>Price drop alert</InboxItemTitle>
        </InboxItemHeader>
        <InboxItemDescription>
          Rumours by Fleetwood Mac is now available at a lower price.
        </InboxItemDescription>
        <InboxItemLink>View listing</InboxItemLink>
        <InboxItemFooter>
          <InboxItemTime date="Jul 14" time="9:15 AM" />
          <InboxItemActions>
            <Button variant="outline" size="icon-sm">
              <svg
                className="size-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="1" />
                <circle cx="19" cy="12" r="1" />
                <circle cx="5" cy="12" r="1" />
              </svg>
            </Button>
          </InboxItemActions>
        </InboxItemFooter>
      </InboxItemContent>
    </InboxItem>
  ),
};

export const MultipleItems: Story = {
  render: () => (
    <div className="w-[400px] divide-y rounded-lg border">
      <InboxItem>
        <InboxItemAvatar>JD</InboxItemAvatar>
        <InboxItemContent>
          <InboxItemHeader>
            <InboxItemTitle>New album added</InboxItemTitle>
          </InboxItemHeader>
          <InboxItemDescription>
            Abbey Road by The Beatles has been added.
          </InboxItemDescription>
        </InboxItemContent>
      </InboxItem>
      <InboxItem>
        <InboxItemAvatar>KL</InboxItemAvatar>
        <InboxItemContent>
          <InboxItemHeader>
            <InboxItemTitle>Price drop alert</InboxItemTitle>
          </InboxItemHeader>
          <InboxItemDescription>
            Rumours by Fleetwood Mac is now available at a lower price.
          </InboxItemDescription>
        </InboxItemContent>
      </InboxItem>
      <InboxItem>
        <InboxItemAvatar>MN</InboxItemAvatar>
        <InboxItemContent>
          <InboxItemHeader>
            <InboxItemTitle>Collection milestone</InboxItemTitle>
          </InboxItemHeader>
          <InboxItemDescription>
            You now have over 100 albums in your collection.
          </InboxItemDescription>
        </InboxItemContent>
      </InboxItem>
    </div>
  ),
};
