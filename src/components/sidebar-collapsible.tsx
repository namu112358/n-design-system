"use client"

import * as React from "react"
import { Collapsible } from "@base-ui/react/collapsible"
import { Popover } from "@base-ui/react/popover"
import { ChevronRightIcon } from "lucide-react"

import { SidebarCollapsibleContext } from "../hooks/sidebar-collapsible-context.js"
import { cn } from "../lib/utils.js"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  useSidebar,
} from "./sidebar.js"

/** サイドバーがアイコンだけに畳まれているか */
function useIconOnly() {
  const collapsible = React.useContext(SidebarCollapsibleContext)
  return useSidebar().state === "collapsed" && collapsible === "icon"
}

type OpenProps = {
  defaultOpen?: boolean
  /** 開閉の状態を外で持つときに渡す */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

function useOpen({ defaultOpen = false, open: openProp, onOpenChange }: OpenProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolledOpen
  function setOpen(next: boolean) {
    setUncontrolledOpen(next)
    onOpenChange?.(next)
  }
  return [open, setOpen] as const
}

const panelClassName =
  "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"

const chevronClassName =
  "ml-auto transition-transform duration-200 motion-reduce:transition-none"

export type SidebarGroupCollapsibleProps = OpenProps &
  Omit<React.ComponentProps<"div">, "ref"> & {
    /** 見出し。押すとまとまりごと開閉する */
    label: React.ReactNode
  }

/** 見出しを押して開閉する、メニューのまとまり。中には SidebarMenu を置く */
function SidebarGroupCollapsible({
  label,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  children,
  ...props
}: SidebarGroupCollapsibleProps) {
  const iconOnly = useIconOnly()
  const [open, setOpen] = useOpen({ defaultOpen, open: openProp, onOpenChange })

  return (
    <Collapsible.Root
      // アイコンだけの間は見出しを押せないので、閉じていても中の項目を出す
      open={open || iconOnly}
      onOpenChange={setOpen}
      render={<SidebarGroup {...props} />}
    >
      <SidebarGroupLabel
        inert={iconOnly}
        className="w-full hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        render={<Collapsible.Trigger />}
      >
        <span className="truncate">{label}</span>
        <ChevronRightIcon
          aria-hidden
          className={cn(chevronClassName, open && "rotate-90")}
        />
      </SidebarGroupLabel>
      {/* 2px の余白は、フォーカスの枠が overflow-hidden で切れないようにするため */}
      <Collapsible.Panel className={cn(panelClassName, "-m-0.5 p-0.5")}>
        <SidebarGroupContent>{children}</SidebarGroupContent>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

function usePopupOpen(iconOnly: boolean) {
  const [popupOpen, setPopupOpen] = React.useState(false)
  // 残しておくと、次にアイコンだけに畳んだときに勝手に開く
  if (popupOpen && !iconOnly) setPopupOpen(false)
  return [popupOpen, setPopupOpen] as const
}

/** アイコンだけの間、親の横に出す子の一覧 */
function ChildrenPopup({
  label,
  onSelect,
  children,
}: {
  label: string
  onSelect: () => void
  children: React.ReactNode
}) {
  return (
    <Popover.Portal>
      <Popover.Positioner
        side="right"
        align="start"
        sideOffset={8}
        className="isolate z-50"
      >
        <Popover.Popup
          data-slot="sidebar-menu-collapsible-popup"
          className="max-h-(--available-height) min-w-48 origin-(--transform-origin) overflow-y-auto rounded-lg bg-sidebar p-1 text-sidebar-foreground shadow-md ring-1 ring-foreground/10 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          onClick={(event) => {
            // 子を選んだら閉じる
            if ((event.target as Element).closest("a, button")) {
              onSelect()
            }
          }}
        >
          <Popover.Title className="px-2 py-1.5 text-xs font-medium text-sidebar-foreground/70">
            {label}
          </Popover.Title>
          <ul className="flex flex-col gap-1">{children}</ul>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  )
}

export type SidebarMenuCollapsibleProps = OpenProps &
  Omit<React.ComponentProps<"li">, "ref"> & {
    icon?: React.ReactNode
    label: string
    /** いまいる画面が子の中にあるか。true なら最初から開き、子が隠れている間は親に色を付ける */
    isActive?: boolean
  }

/** 押すと子の項目が開く、メニューの項目。中には SidebarMenuSubItem を置く */
function SidebarMenuCollapsible({
  icon,
  label,
  isActive = false,
  defaultOpen = isActive,
  open: openProp,
  onOpenChange,
  children,
  ...props
}: SidebarMenuCollapsibleProps) {
  const iconOnly = useIconOnly()
  const [open, setOpen] = useOpen({ defaultOpen, open: openProp, onOpenChange })
  const [popupOpen, setPopupOpen] = usePopupOpen(iconOnly)
  const panelId = React.useId()
  const expanded = open && !iconOnly

  return (
    <Collapsible.Root open={expanded} render={<SidebarMenuItem {...props} />}>
      {/* 幅を切り替えてもフォーカスが外れないように、同じボタンで両方の開閉を受ける */}
      <Popover.Root
        open={popupOpen}
        onOpenChange={(next) =>
          iconOnly ? setPopupOpen(next) : setOpen(!open)
        }
      >
        <Popover.Trigger
          render={
            <SidebarMenuButton
              tooltip={label}
              isActive={isActive && !expanded}
            />
          }
          {...(!iconOnly && {
            "aria-haspopup": undefined,
            "aria-expanded": open,
            "aria-controls": open ? panelId : undefined,
          })}
        >
          {icon}
          <span className="truncate">{label}</span>
          <ChevronRightIcon
            aria-hidden
            className={cn(
              chevronClassName,
              "group-data-[collapsible=icon]:hidden",
              open && "rotate-90"
            )}
          />
        </Popover.Trigger>
        <ChildrenPopup label={label} onSelect={() => setPopupOpen(false)}>
          {children}
        </ChildrenPopup>
      </Popover.Root>
      <Collapsible.Panel id={panelId} className={panelClassName}>
        <SidebarMenuSub>{children}</SidebarMenuSub>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

export { SidebarGroupCollapsible, SidebarMenuCollapsible }
