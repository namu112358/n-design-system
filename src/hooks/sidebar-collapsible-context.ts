import * as React from "react"

/** 内側の部品に、デスクトップの Sidebar がどう畳まれるかを伝える */
export const SidebarCollapsibleContext = React.createContext<
  "offcanvas" | "icon" | null
>(null)
