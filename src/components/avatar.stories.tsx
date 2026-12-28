import { placeholder } from "../../.storybook/placeholder.js";
import preview from "../../.storybook/preview.js";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "./avatar.js";

/**
 * An image element with a fallback for representing the user.
 */
const meta = preview.meta({
  title: "Components/Avatar",
  component: Avatar,
  tags: ["autodocs"],
  argTypes: {},
  render: (args) => (
    <Avatar {...args}>
      <AvatarImage src={placeholder("shadcn")} />
      <AvatarFallback>CN</AvatarFallback>
    </Avatar>
  ),
  parameters: {
    layout: "centered",
  },
});

export default meta;

/**
 * The default form of the avatar.
 */
export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });
