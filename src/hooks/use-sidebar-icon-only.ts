import * as React from "react"

/** サイドバーがアイコンだけに畳まれている間、その内側で true になる */
export const SidebarIconOnlyContext = React.createContext(false)

export function useSidebarIconOnly() {
  return React.useContext(SidebarIconOnlyContext)
}
