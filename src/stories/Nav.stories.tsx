import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Button } from "../components/ui/button";

function NavLinkButton({
  to,
  children,
}: {
  to: string;
  children: React.ReactNode;
}) {
  return (
    <Button className="text-xl first:pl-0" variant="link" asChild>
      <a href={to}>{children}</a>
    </Button>
  );
}

function MockHeaderUser() {
  return (
    <div className="flex items-center gap-2">
      <div className="size-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
        JD
      </div>
      <span className="text-sm">John Doe</span>
    </div>
  );
}

function Nav() {
  return (
    <nav className="py-4 text-xl flex justify-between">
      <div className="flex gap-2">
        <NavLinkButton to="/">Home</NavLinkButton>
        <NavLinkButton to="/database">Database</NavLinkButton>
      </div>
      <div>
        <MockHeaderUser />
      </div>
    </nav>
  );
}

const meta = {
  title: "Navigation/Nav",
  component: Nav,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof Nav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCustomLinks: Story = {
  render: () => (
    <nav className="py-4 text-xl flex justify-between">
      <div className="flex gap-2">
        <NavLinkButton to="/">Home</NavLinkButton>
        <NavLinkButton to="/database">Database</NavLinkButton>
        <NavLinkButton to="/about">About</NavLinkButton>
      </div>
      <div>
        <MockHeaderUser />
      </div>
    </nav>
  ),
};

export const LoggedOut: Story = {
  render: () => (
    <nav className="py-4 text-xl flex justify-between">
      <div className="flex gap-2">
        <NavLinkButton to="/">Home</NavLinkButton>
        <NavLinkButton to="/database">Database</NavLinkButton>
      </div>
      <div>
        <Button variant="outline">Sign In</Button>
      </div>
    </nav>
  ),
};
