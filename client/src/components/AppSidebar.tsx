import * as Icons from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getAppSections, getSetting } from "@/lib/api";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

export function AppSidebar() {
  const { data: sections = [] } = useQuery({
    queryKey: ["app-sections"],
    queryFn: getAppSections,
  });

  const { data: siteName } = useQuery({
    queryKey: ['/api/settings/site_name'],
    queryFn: () => getSetting('site_name'),
  });

  const { data: siteFont } = useQuery({
    queryKey: ['/api/settings/site_font'],
    queryFn: () => getSetting('site_font'),
  });

  const { data: siteFontUrl } = useQuery({
    queryKey: ['/api/settings/site_font_url'],
    queryFn: () => getSetting('site_font_url'),
  });

  const visibleSections = sections
    .filter((section: any) => section.isVisible)
    .sort((a: any, b: any) => a.displayOrder - b.displayOrder);

  const handleLogoClick = () => {
    window.location.href = '/';
  };

  const displayName = siteName?.value || 'SouthFlows';
  const fontFamily = siteFontUrl?.value ? 'SiteCustomFont' : (siteFont?.value || 'inherit');

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          {siteFontUrl?.value && (
            <style>{`
              @font-face {
                font-family: 'SiteCustomFont';
                src: url('${siteFontUrl.value}');
              }
            `}</style>
          )}
          <div className="px-4 py-4 cursor-pointer" onClick={handleLogoClick}>
            <h1 
              className="text-2xl font-bold text-white"
              style={{ fontFamily }}
            >
              {displayName}
            </h1>
          </div>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleSections.map((section: any) => {
                const Icon = (Icons as any)[section.icon] || Icons.HelpCircle;
                return (
                  <div key={section.id}>
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href={section.url} data-testid={`link-${section.key}`}>
                          {section.customIconUrl ? (
                            <img 
                              src={section.customIconUrl} 
                              alt={section.title} 
                              className="w-5 h-5 object-contain" 
                            />
                          ) : (
                            <Icon className="w-5 h-5" />
                          )}
                          <span>{section.title}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    {section.hasSeparatorAfter && (
                      <Separator className="my-2" />
                    )}
                  </div>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
