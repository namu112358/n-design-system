import preview from "../../.storybook/preview.js";

import { Label } from "./label.js";

/**
 * Renders an accessible label associated with controls.
 */
const meta = preview.meta({
  title: "Components/Label",
  component: Label,
  tags: ["autodocs"],
  argTypes: {
    children: {
      control: { type: "text" },
    },
  },
  args: {
    children: "Your email address",
    htmlFor: "email",
  },
});

export default meta;

/**
 * The default form of the label.
 */
export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });
