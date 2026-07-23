import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "../components/ui/alert";

const meta = {
  title: "UI/Alert",
  component: Alert,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <Alert>
        <AlertTitle>Heads up!</AlertTitle>
        <AlertDescription>
          You can add components to your app using the CLI.
        </AlertDescription>
      </Alert>
    </div>
  ),
};

export const Destructive: Story = {
  render: () => (
    <div className="w-80">
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Your session has expired. Please log in again.
        </AlertDescription>
      </Alert>
    </div>
  ),
};

export const WithAction: Story = {
  render: () => (
    <div className="w-80">
      <Alert>
        <AlertTitle>Update available</AlertTitle>
        <AlertDescription>
          A new version of the app is ready to install.
        </AlertDescription>
        <AlertAction>
          <button className="text-sm font-medium underline underline-offset-4 hover:text-foreground">
            Install
          </button>
        </AlertAction>
      </Alert>
    </div>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <div className="w-80">
      <Alert>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
        <AlertTitle>Info</AlertTitle>
        <AlertDescription>
          This is an alert with an icon. It uses grid layout to align the icon.
        </AlertDescription>
      </Alert>
    </div>
  ),
};

export const DestructiveWithAction: Story = {
  render: () => (
    <div className="w-80">
      <Alert variant="destructive">
        <AlertTitle>Deletion failed</AlertTitle>
        <AlertDescription>
          The record could not be deleted. It may be referenced by other data.
        </AlertDescription>
        <AlertAction>
          <button className="text-sm font-medium underline underline-offset-4 hover:text-foreground">
            Retry
          </button>
        </AlertAction>
      </Alert>
    </div>
  ),
};
