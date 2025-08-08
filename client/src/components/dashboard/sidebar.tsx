import { useQuery } from "@tanstack/react-query";
import { type BotStats } from "@shared/schema";
import { 
  BarChart3, 
  Hash, 
  Heart, 
  Settings, 
  FileText, 
  LayoutDashboard, 
  Activity 
} from "lucide-react";

export default function Sidebar() {
  const { data: stats } = useQuery<BotStats>({
    queryKey: ["/api/bot/stats"],
  });

  const navigationItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "#", active: true },
    { 
      icon: Heart, 
      label: "Prayer Requests", 
      href: "#", 
      badge: stats?.totalPrayers || 0 
    },
    { icon: Settings, label: "Bot Settings", href: "#" },
    { icon: Hash, label: "Channels", href: "#" },
    { icon: BarChart3, label: "Analytics", href: "#" },
    { icon: FileText, label: "Logs", href: "#" },
  ];

  return (
    <aside className="w-64 bg-discord-darker text-white flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-discord-primary rounded-lg flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Prayer Bot</h1>
            <p className="text-sm text-gray-400">Online</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigationItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              item.active
                ? "bg-discord-primary text-white"
                : "text-gray-300 hover:bg-gray-700"
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span className="ml-auto bg-discord-primary text-white text-xs px-2 py-1 rounded-full">
                {item.badge}
              </span>
            )}
          </a>
        ))}
      </nav>
      
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-300">Bot Active</span>
        </div>
        <p className="text-xs text-gray-500 mt-1">Uptime: 2d 14h 32m</p>
      </div>
    </aside>
  );
}
