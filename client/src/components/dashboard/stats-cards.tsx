import { type BotStats } from "@shared/schema";
import { Heart, Users, Terminal, MessageSquare } from "lucide-react";

interface StatsCardsProps {
  stats?: BotStats;
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const statsData = [
    {
      title: "Total Prayers",
      value: stats?.totalPrayers || 0,
      icon: Heart,
      change: "+12%",
      changeText: "from last week",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Active Users",
      value: stats?.activeUsers || 0,
      icon: Users,
      change: "+5%",
      changeText: "from last week",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Commands Used",
      value: stats?.commandsUsed || 0,
      icon: Terminal,
      change: "+8%",
      changeText: "from last week",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      title: "Server Guilds",
      value: stats?.serverGuilds || 0,
      icon: MessageSquare,
      change: "No change",
      changeText: "",
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsData.map((stat) => (
        <div key={stat.title} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.title}</p>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            </div>
            <div className={`w-12 h-12 ${stat.iconBg} rounded-lg flex items-center justify-center`}>
              <stat.icon className={`${stat.iconColor} w-6 h-6`} />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className={`text-sm font-medium ${
              stat.change.includes('+') ? 'text-green-600' : 'text-gray-500'
            }`}>
              {stat.change}
            </span>
            {stat.changeText && (
              <span className="text-gray-500 text-sm ml-1">{stat.changeText}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
