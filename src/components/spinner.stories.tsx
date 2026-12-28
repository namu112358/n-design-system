import preview from "../../.storybook/preview.js";
import { ArrowUpIcon } from "lucide-react";

import { Badge } from "./badge.js";
import { Button } from "./button.js";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./empty.js";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
} from "./input-group.js";
import {
  Item,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "./item.js";
import { Spinner } from "./spinner.js";

/**
 * An indicator that can be used to show a loading state.
 */
const meta = preview.meta({
  title: "Components/Spinner",
  component: Spinner,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
});

export default meta;

/**
 * The default spinner with payment processing example.
 */
export const WithItem = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <div className="flex w-full max-w-xs flex-col gap-4 [--radius:1rem]">
      <Item variant="muted">
        <ItemMedia>
          <Spinner {...args} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="line-clamp-1">Processing payment...</ItemTitle>
        </ItemContent>
        <ItemContent className="flex-none justify-end">
          <span className="text-sm tabular-nums">$100.00</span>
        </ItemContent>
      </Item>
    </div>
  ),
});

/**
 * Add a spinner to a button to indicate a loading state.
 */
export const WithButton = meta.story({
  render: (args) => (
    <Button disabled size="sm">
      <Spinner {...args} />
      Loading...
    </Button>
  ),
});

/**
 * You can also use a spinner inside a badge.
 */
export const WithBadge = meta.story({
  render: (args) => (
    <Badge>
      <Spinner {...args} />
      Syncing
    </Badge>
  ),
});

/**
 * Input Group can have spinners inside InputGroupAddon.
 */
export const WithInputGroup = meta.story({
  // 無効な欄の説明文は、WCAG のコントラスト基準の対象外
  parameters: { a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } } },
  render: (args) => (
    <div className="flex w-full max-w-md flex-col gap-4">
      <InputGroup>
        <InputGroupInput placeholder="Send a message..." disabled />
        <InputGroupAddon align="inline-end">
          <Spinner {...args} />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea placeholder="Send a message..." disabled />
        <InputGroupAddon align="block-end">
          <Spinner /> Validating...
          <InputGroupButton className="ml-auto" variant="default">
            <ArrowUpIcon />
            <span className="sr-only">Send</span>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
});

/**
 * Spinner used in Empty component for loading states.
 */
export const WithEmpty = meta.story({
  render: (args) => (
    <Empty className="w-full">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Spinner {...args} />
        </EmptyMedia>
        <EmptyTitle>Processing your request</EmptyTitle>
        <EmptyDescription>
          Please wait while we process your request. Do not refresh the page.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm">
          Cancel
        </Button>
      </EmptyContent>
    </Empty>
  ),
});
