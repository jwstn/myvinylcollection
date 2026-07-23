import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";

const meta = {
  title: "UI/Tabs",
  component: Tabs,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Tabs defaultValue="account" className="w-[400px]">
      <TabsList>
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <p className="p-4 text-muted-foreground">
          Make changes to your account here.
        </p>
      </TabsContent>
      <TabsContent value="password">
        <p className="p-4 text-muted-foreground">Change your password here.</p>
      </TabsContent>
      <TabsContent value="settings">
        <p className="p-4 text-muted-foreground">Manage your settings here.</p>
      </TabsContent>
    </Tabs>
  ),
};

export const LineVariant: Story = {
  render: () => (
    <Tabs defaultValue="tab1" className="w-[400px]">
      <TabsList variant="line">
        <TabsTrigger value="tab1">Overview</TabsTrigger>
        <TabsTrigger value="tab2">Analytics</TabsTrigger>
        <TabsTrigger value="tab3">Reports</TabsTrigger>
      </TabsList>
      <TabsContent value="tab1">
        <p className="p-4 text-muted-foreground">Overview content goes here.</p>
      </TabsContent>
      <TabsContent value="tab2">
        <p className="p-4 text-muted-foreground">
          Analytics content goes here.
        </p>
      </TabsContent>
      <TabsContent value="tab3">
        <p className="p-4 text-muted-foreground">Reports content goes here.</p>
      </TabsContent>
    </Tabs>
  ),
};

export const Vertical: Story = {
  render: () => (
    <Tabs
      defaultValue="general"
      orientation="vertical"
      className="flex w-[500px] gap-4"
    >
      <TabsList orientation="vertical">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="integrations">Integrations</TabsTrigger>
      </TabsList>
      <div className="flex-1">
        <TabsContent value="general">
          <p className="p-4 text-muted-foreground">General settings content.</p>
        </TabsContent>
        <TabsContent value="billing">
          <p className="p-4 text-muted-foreground">Billing settings content.</p>
        </TabsContent>
        <TabsContent value="integrations">
          <p className="p-4 text-muted-foreground">
            Integrations settings content.
          </p>
        </TabsContent>
      </div>
    </Tabs>
  ),
};

export const VerticalLineVariant: Story = {
  render: () => (
    <Tabs
      defaultValue="profile"
      orientation="vertical"
      className="flex w-[500px] gap-4"
    >
      <TabsList variant="line" orientation="vertical">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
      </TabsList>
      <div className="flex-1">
        <TabsContent value="profile">
          <p className="p-4 text-muted-foreground">Profile content.</p>
        </TabsContent>
        <TabsContent value="notifications">
          <p className="p-4 text-muted-foreground">Notifications content.</p>
        </TabsContent>
        <TabsContent value="security">
          <p className="p-4 text-muted-foreground">Security content.</p>
        </TabsContent>
      </div>
    </Tabs>
  ),
};

export const DisabledTab: Story = {
  render: () => (
    <Tabs defaultValue="active" className="w-[400px]">
      <TabsList>
        <TabsTrigger value="active">Active</TabsTrigger>
        <TabsTrigger value="disabled" disabled>
          Disabled
        </TabsTrigger>
        <TabsTrigger value="other">Other</TabsTrigger>
      </TabsList>
      <TabsContent value="active">
        <p className="p-4 text-muted-foreground">Active tab content.</p>
      </TabsContent>
      <TabsContent value="other">
        <p className="p-4 text-muted-foreground">Other tab content.</p>
      </TabsContent>
    </Tabs>
  ),
};
