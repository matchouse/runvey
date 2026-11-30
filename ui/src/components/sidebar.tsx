import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { ChevronsUpDown, EllipsisVertical, Moon, Settings, Sun, SunMoon } from "lucide-react";
import { Badge } from "./ui/badge";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useTheme } from "@/hooks/theme";
import Logo from "./logo";
import { ContextSwitcher } from "./ui/context-switcher";
import { Button } from "./ui/button";
import { SidebarNav } from "./sidebar-nav";

export function AppSidebar() {
  const { setTheme, theme } = useTheme();
  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-1">
            <a href="/" aria-label="Runvey home" className="shrink-0 rounded-md p-1 h-7.5">
              <Logo variant="mark" />
            </a>
            <span aria-hidden="true" className="text-lg font-light text-muted-foreground/50">
              /
            </span>
            <p className="font-heading flex-1 truncate">Acme sdlkfjsldkfjsldkfjsdklfjsldkfjsdf</p>
            <Badge variant={"outline"}>Hobby</Badge>
            <ContextSwitcher
              items={[{ id: "acme", name: "Acme Inc.", icon: <Avatar />, badge: "Hobby" }]}
              selectedId="acme"
              onSelect={(id) => {
                console.log(id);
              }}
              trigger={
                <Button size="icon" variant="ghost">
                  <ChevronsUpDown />
                </Button>
              }
              searchPlaceholder="Teams"
              createAction={{
                label: "Create Team",
                description: "Collaborate with others in a shared workspace",
                onSelect: () => {},
              }}
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarNav />
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  />
                }
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={""} alt={"CN"} />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Vijay</span>
                  <span className="truncate text-xs text-muted-foreground">vijay@example.com</span>
                </div>
                <EllipsisVertical className="ml-auto size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuGroup>
                  <DropdownMenuItem className="p-0 font-normal cursor-pointer">
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm w-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={""} alt={"Vijay"} />
                        <AvatarFallback>Vi</AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium">Vijay</span>
                        <span className="truncate text-xs text-muted-foreground">
                          vijay@example.com
                        </span>
                      </div>
                      <div className="mr-2">
                        <Settings />
                      </div>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      {theme === "light" ? <Sun /> : theme === "dark" ? <Moon /> : <SunMoon />}
                      Theme
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent className={"min-w-34"}>
                        <DropdownMenuCheckboxItem
                          checked={theme === "light"}
                          onCheckedChange={() => setTheme("light")}
                        >
                          Light
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem
                          checked={theme === "dark"}
                          onCheckedChange={() => setTheme("dark")}
                        >
                          Dark
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem
                          checked={theme === "system"}
                          onCheckedChange={() => setTheme("system")}
                        >
                          System
                        </DropdownMenuCheckboxItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
