import { placeholder } from "../../.storybook/placeholder.js";
import preview from "../../.storybook/preview.js";

import { AspectRatio } from "./aspect-ratio.js";

/**
 * Displays content within a desired ratio.
 */
const meta = preview.meta({
  title: "Components/AspectRatio",
  component: AspectRatio,
  tags: ["autodocs"],
  argTypes: {},
  render: (args) => (
    <AspectRatio {...args} className="bg-slate-50 dark:bg-slate-800">
      <img
        src={placeholder("photo-1576075796033")}
        alt="Photo by Alvaro Pinot"
        className="size-full rounded-md object-cover"
      />
    </AspectRatio>
  ),
  decorators: [
    (Story) => (
      <div className="w-1/2">
        <Story />
      </div>
    ),
  ],
});

export default meta;

/**
 * The default form of the aspect ratio.
 */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  args: {
    ratio: 16 / 9,
  },
});

/**
 * Use the `1:1` aspect ratio to display a square image.
 */
export const Square = meta.story({
  args: {
    ratio: 1,
  },
});

/**
 * Use the `4:3` aspect ratio to display a landscape image.
 */
export const Landscape = meta.story({
  args: {
    ratio: 4 / 3,
  },
});

/**
 * Use the `2.35:1` aspect ratio to display a cinemascope image.
 */
export const Cinemascope = meta.story({
  args: {
    ratio: 2.35 / 1,
  },
});
