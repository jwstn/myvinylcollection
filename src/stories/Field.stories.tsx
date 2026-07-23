import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "../components/ui/field";
import { Input } from "../components/ui/input";

const meta = {
  title: "UI/Field",
  component: Field,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    orientation: {
      control: "select",
      options: ["vertical", "horizontal", "responsive"],
    },
  },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {
  render: () => (
    <div className="w-72">
      <Field orientation="vertical">
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input id="email" type="email" placeholder="Enter your email" />
        <FieldDescription>We'll never share your email.</FieldDescription>
      </Field>
    </div>
  ),
};

export const Horizontal: Story = {
  render: () => (
    <div className="w-96">
      <Field orientation="horizontal">
        <FieldLabel htmlFor="name">Name</FieldLabel>
        <FieldContent>
          <Input id="name" placeholder="Enter your name" />
          <FieldDescription>Your full name.</FieldDescription>
        </FieldContent>
      </Field>
    </div>
  ),
};

export const Responsive: Story = {
  render: () => (
    <div className="w-96">
      <Field orientation="responsive">
        <FieldLabel htmlFor="username">Username</FieldLabel>
        <FieldContent>
          <Input id="username" placeholder="Enter username" />
          <FieldDescription>This will be your display name.</FieldDescription>
        </FieldContent>
      </Field>
    </div>
  ),
};

export const WithError: Story = {
  render: () => (
    <div className="w-72">
      <Field orientation="vertical" data-invalid>
        <FieldLabel htmlFor="email-error">Email</FieldLabel>
        <Input
          id="email-error"
          type="email"
          placeholder="Enter your email"
          aria-invalid
        />
        <FieldError>Please enter a valid email address.</FieldError>
      </Field>
    </div>
  ),
};

export const WithMultipleErrors: Story = {
  render: () => (
    <div className="w-72">
      <Field orientation="vertical" data-invalid>
        <FieldLabel htmlFor="password">Password</FieldLabel>
        <Input
          id="password"
          type="password"
          placeholder="Enter password"
          aria-invalid
        />
        <FieldError
          errors={[
            { message: "Password must be at least 8 characters." },
            { message: "Password must contain a number." },
          ]}
        />
      </Field>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="w-72">
      <Field orientation="vertical" data-disabled>
        <FieldLabel htmlFor="disabled-input">Email</FieldLabel>
        <Input
          id="disabled-input"
          type="email"
          placeholder="Enter your email"
          disabled
        />
        <FieldDescription>You cannot change this field.</FieldDescription>
      </Field>
    </div>
  ),
};

export const FieldSetExample: Story = {
  render: () => (
    <div className="w-72">
      <FieldSet>
        <FieldLegend>Account Details</FieldLegend>
        <Field orientation="vertical">
          <FieldLabel htmlFor="fs-name">Name</FieldLabel>
          <Input id="fs-name" placeholder="Enter name" />
        </Field>
        <Field orientation="vertical">
          <FieldLabel htmlFor="fs-email">Email</FieldLabel>
          <Input id="fs-email" type="email" placeholder="Enter email" />
          <FieldDescription>We'll never share your email.</FieldDescription>
        </Field>
      </FieldSet>
    </div>
  ),
};

export const FieldSetWithLabelVariant: Story = {
  render: () => (
    <div className="w-72">
      <FieldSet>
        <FieldLegend variant="label">Preferences</FieldLegend>
        <Field orientation="vertical">
          <FieldLabel htmlFor="lang">Language</FieldLabel>
          <Input id="lang" placeholder="English" />
        </Field>
        <Field orientation="vertical">
          <FieldLabel htmlFor="tz">Timezone</FieldLabel>
          <Input id="tz" placeholder="UTC" />
        </Field>
      </FieldSet>
    </div>
  ),
};

export const FieldGroupExample: Story = {
  render: () => (
    <div className="w-72">
      <FieldGroup>
        <Field orientation="vertical">
          <FieldLabel htmlFor="fg-first">First name</FieldLabel>
          <Input id="fg-first" placeholder="First name" />
        </Field>
        <Field orientation="vertical">
          <FieldLabel htmlFor="fg-last">Last name</FieldLabel>
          <Input id="fg-last" placeholder="Last name" />
        </Field>
        <FieldSeparator />
        <Field orientation="vertical">
          <FieldLabel htmlFor="fg-email">Email</FieldLabel>
          <Input id="fg-email" type="email" placeholder="Email" />
        </Field>
      </FieldGroup>
    </div>
  ),
};

export const WithFieldTitle: Story = {
  render: () => (
    <div className="w-72">
      <Field orientation="vertical">
        <FieldTitle>Notification Settings</FieldTitle>
        <FieldDescription>Choose how you want to be notified.</FieldDescription>
      </Field>
    </div>
  ),
};

export const HorizontalWithError: Story = {
  render: () => (
    <div className="w-96">
      <Field orientation="horizontal" data-invalid>
        <FieldLabel htmlFor="horiz-email">Email</FieldLabel>
        <FieldContent>
          <Input
            id="horiz-email"
            type="email"
            placeholder="Enter email"
            aria-invalid
          />
          <FieldError>Please enter a valid email.</FieldError>
        </FieldContent>
      </Field>
    </div>
  ),
};
