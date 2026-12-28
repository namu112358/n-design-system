import preview from "../../.storybook/preview.js";
import { AlertCircle } from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "./alert.js";

/**
 * Displays a callout for user attention.
 */
const meta = preview.meta({
  title: "Components/Alert",
  component: Alert,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      options: ["default", "destructive"],
      control: { type: "radio" },
    },
  },
  args: {
    variant: "default",
  },
  render: (args) => (
    <Alert {...args}>
      <AlertTitle>Heads up!</AlertTitle>
      <AlertDescription>
        You can add components to your app using the cli.
      </AlertDescription>
    </Alert>
  ),
});

export default meta;

/**
 * The default form of the alert.
 */
export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });

/**
 * Use the `destructive` alert to indicate a destructive action.
 */
export const Destructive = meta.story({
  render: (args) => (
    <Alert {...args}>
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>
        Your session has expired. Please log in again.
      </AlertDescription>
    </Alert>
  ),
  args: {
    variant: "destructive",
  },
});
