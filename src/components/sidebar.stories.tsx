import preview from "../../.storybook/preview.js";
import { expect, fn, userEvent } from "storybook/test";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "./sidebar.js";
import {
  Calendar,
  ChevronUp,
  Home,
  Inbox,
  Search,
  Settings,
  User2,
} from "lucide-react";

/**
 * A composable, themeable and customizable sidebar component.
 */
const meta = preview.meta({
  title: "Components/Sidebar",
  component: Sidebar,
  tags: ["autodocs"],
  argTypes: {
    side: {
      options: ["left", "right"],
      control: { type: "radio" },
    },
    variant: {
      options: ["sidebar", "floating", "inset"],
      control: { type: "radio" },
    },
    collapsible: {
      options: ["offcanvas", "icon", "none"],
      control: { type: "radio" },
    },
  },
  args: {
    side: "left",
    variant: "sidebar",
    collapsible: "icon",
  },
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <SidebarProvider>
        <Story />
        <section className="m-4">
          <SidebarTrigger />
          <div className="size-full" />
        </section>
      </SidebarProvider>
    ),
  ],
});

export default meta;

// Menu items.
const items = [
  {
    title: "Home",
    url: "#",
    icon: Home,
  },
  {
    title: "Inbox",
    url: "#",
    icon: Inbox,
  },
  {
    title: "Calendar",
    url: "#",
    icon: Calendar,
  },
  {
    title: "Search",
    url: "#",
    icon: Search,
  },
  {
    title: "Settings",
    url: "#",
    icon: Settings,
  },
];

/**
 * A simple sidebar with a group of menu items.
 */
export const Simple = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <Sidebar {...args}>
      <SidebarHeader />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Application</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    render={(props) => <a href={item.url} {...props} />}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  ),
});

/**
 * A simple sidebar with a footer menu item.
 */
export const Footer = meta.story({
  render: (args) => (
    <Sidebar {...args}>
      <SidebarHeader />
      <SidebarContent />
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton />}>
                <User2 /> Username
                <ChevronUp className="ml-auto" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" className="w-(--anchor-width)">
                <DropdownMenuItem>
                  <span>Account</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <span>Billing</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  ),
});

export const ShouldCloseOpen = meta.story({
  ...Simple.input,
  name: "when clicking the trigger, should close and open the sidebar",
  tags: ["!dev", "!autodocs", "!manifest"],
  play: async ({ canvas, step }) => {
    const sidebarBtn = await canvas.findByRole("button", {
      name: /toggle/i,
    });
    await step("close the sidebar", async () => {
      await userEvent.click(sidebarBtn);
    });

    await step("reopen the sidebar", async () => {
      await userEvent.click(sidebarBtn);
    });
  },
});

export const ShouldLeaveTabOrderWhenOffcanvas = meta.story({
  ...Simple.input,
  name: "when collapsed off canvas, should not be focusable",
  tags: ["!dev", "!autodocs", "!manifest"],
  args: { collapsible: "offcanvas" },
  play: async ({ canvas }) => {
    const trigger = await canvas.findByRole("button", { name: /toggle/i });
    const home = canvas.getByRole("link", { name: "Home" });
    await userEvent.click(trigger);
    home.focus();
    await expect(home).not.toHaveFocus();

    await userEvent.click(trigger);
    home.focus();
    await expect(home).toHaveFocus();
  },
});

const onOpenChange = fn();

export const ShouldToggleWithOnlyOnOpenChange = meta.story({
  name: "when only onOpenChange is given, should still toggle",
  tags: ["!dev", "!autodocs", "!manifest"],
  render: () => (
    <SidebarProvider onOpenChange={onOpenChange}>
      <Sidebar data-testid="target">
        <SidebarContent />
      </Sidebar>
      <SidebarTrigger data-testid="target-trigger" />
    </SidebarProvider>
  ),
  play: async ({ canvas }) => {
    onOpenChange.mockClear();
    const root = canvas.getByTestId("target").closest("[data-state]");
    await expect(root).toHaveAttribute("data-state", "expanded");
    await userEvent.click(canvas.getByTestId("target-trigger"));
    await expect(onOpenChange).toHaveBeenCalledWith(false);
    await expect(root).toHaveAttribute("data-state", "collapsed");
  },
});
