import preview from "../../.storybook/preview.js";

import { Slider } from "./slider.js";

/**
 * An input where the user selects a value from within a given range.
 */
const meta = preview.meta({
  title: "Components/Slider",
  component: Slider,
  tags: ["autodocs"],
  argTypes: {},
  render: (args) => (
    <>
      <span id="slider-label" className="mb-3 block text-sm">
        Volume
      </span>
      <Slider aria-labelledby="slider-label" {...args} />
    </>
  ),
  args: {
    defaultValue: [33],
    max: 100,
    step: 1,
  },
});

export default meta;

/**
 * The default form of the slider.
 */
export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });

/**
 * Use the `orientation` prop to render a vertical slider.
 */
export const Vertical = meta.story({
  args: {
    orientation: "vertical",
    className: "h-40",
  },
});

/**
 * Use the `disabled` prop to disable the slider.
 */
export const Disabled = meta.story({
  args: {
    disabled: true,
  },
});
