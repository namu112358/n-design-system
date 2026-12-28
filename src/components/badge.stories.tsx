import preview from "../../.storybook/preview.js";
import { Badge } from "./badge.js";

const meta = preview.meta({ title: "Components/Badge", component: Badge, tags: ["autodocs"] });

export default meta;

const variants = ["default", "secondary", "outline", "destructive"] as const;
const render = () => (
  <div className="flex gap-2">
    {variants.map((variant) => (
      <Badge key={variant} variant={variant}>
        進行中
      </Badge>
    ))}
  </div>
);

export const Variants = meta.story({ render, parameters: { chromatic: { disableSnapshot: false } } });
export const Dark = meta.story({ render, globals: { theme: "dark" } });
