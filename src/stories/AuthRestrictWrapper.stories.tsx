import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";

function AuthRestrictWrapper({
  children,
  hasSession = true,
}: {
  children: React.ReactNode;
  hasSession?: boolean;
}) {
  if (!hasSession) {
    return null;
  }
  return <>{children}</>;
}

const meta = {
  title: "Auth/AuthRestrictWrapper",
  component: AuthRestrictWrapper,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    hasSession: { control: "boolean" },
  },
} satisfies Meta<typeof AuthRestrictWrapper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithSession: Story = {
  args: {
    hasSession: true,
  },
  render: (args) => (
    <AuthRestrictWrapper {...args}>
      <Card className="w-80">
        <CardHeader>
          <CardTitle>Protected Content</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            This content is only visible to authenticated users.
          </p>
          <Button>View Collection</Button>
        </CardContent>
      </Card>
    </AuthRestrictWrapper>
  ),
};

export const WithoutSession: Story = {
  args: {
    hasSession: false,
  },
  render: (args) => (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">
        Content is hidden when there is no session.
      </p>
      <AuthRestrictWrapper {...args}>
        <Card className="w-80">
          <CardHeader>
            <CardTitle>Protected Content</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              This content is only visible to authenticated users.
            </p>
            <Button>View Collection</Button>
          </CardContent>
        </Card>
      </AuthRestrictWrapper>
      <div className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
        No content rendered inside AuthRestrictWrapper
      </div>
    </div>
  ),
};

export const BookmarkButton: Story = {
  args: {
    hasSession: true,
  },
  render: (args) => (
    <AuthRestrictWrapper {...args}>
      <Button>Bookmark</Button>
    </AuthRestrictWrapper>
  ),
};
