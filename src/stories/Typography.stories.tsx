import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  Blockquote,
  H1,
  H2,
  H3,
  H4,
  Large,
  Lead,
  List,
  Muted,
  P,
  Small,
} from "../components/typography";

const meta = {
  title: "UI/Typography",
  component: P,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof P>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {
  render: () => (
    <div className="space-y-8 max-w-3xl">
      <H1>Heading 1</H1>
      <P>
        The quick brown fox jumps over the lazy dog. This is a paragraph showing
        the default text styling with leading-7 line height.
      </P>

      <H2>Heading 2</H2>
      <P>
        The quick brown fox jumps over the lazy dog. This is a paragraph showing
        the default text styling with leading-7 line height.
      </P>

      <H3>Heading 3</H3>
      <P>
        The quick brown fox jumps over the lazy dog. This is a paragraph showing
        the default text styling with leading-7 line height.
      </P>

      <H4>Heading 4</H4>
      <P>
        The quick brown fox jumps over the lazy dog. This is a paragraph showing
        the default text styling with leading-7 line height.
      </P>

      <P>
        The quick brown fox jumps over the lazy dog. This is a paragraph showing
        the default text styling with leading-7 line height.
      </P>

      <Lead>
        This is a lead paragraph. It is slightly larger text used to draw
        attention to important introductory content.
      </Lead>

      <Large>
        This is large text. It is used for emphasis within body text or
        standalone statements.
      </Large>

      <Blockquote>
        &ldquo;Music is the universal language of mankind.&rdquo; &mdash; Henry
        Wadsworth Longfellow
      </Blockquote>

      <List>
        <li>First list item with some descriptive text</li>
        <li>Second list item with some descriptive text</li>
        <li>Third list item with some descriptive text</li>
      </List>

      <div className="space-y-2">
        <Small>
          This is small text, often used for fine print or metadata.
        </Small>
        <Muted>
          This is muted text, used for secondary information or descriptions.
        </Muted>
      </div>
    </div>
  ),
};

export const Headings: Story = {
  render: () => (
    <div className="space-y-6 max-w-3xl">
      <H1>Heading 1 - The quick brown fox</H1>
      <H2>Heading 2 - The quick brown fox</H2>
      <H3>Heading 3 - The quick brown fox</H3>
      <H4>Heading 4 - The quick brown fox</H4>
    </div>
  ),
};

export const Paragraph: Story = {
  render: () => (
    <div className="max-w-3xl space-y-6">
      <P>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </P>
      <P>
        Duis aute irure dolor in reprehenderit in voluptate velit esse cillum
        dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non
        proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
      </P>
    </div>
  ),
};

export const InlineElements: Story = {
  render: () => (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center gap-4">
        <P>Default paragraph</P>
        <Small>Small text</Small>
        <Muted>Muted text</Muted>
      </div>
      <P>
        A paragraph containing <Large>large inline text</Large> and{" "}
        <Small>small inline text</Small> along with{" "}
        <Muted>muted inline text</Muted>.
      </P>
    </div>
  ),
};
