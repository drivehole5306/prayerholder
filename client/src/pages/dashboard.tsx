import { useQuery } from "@tanstack/react-query";
import { type BotStats, type Prayer, type BotActivity } from "@shared/schema";
import Sidebar from "@/components/dashboard/sidebar";
import StatsCards from "@/components/dashboard/stats-cards";
import RecentPrayers from "@/components/dashboard/recent-prayers";
import BotActivityComponent from "@/components/dashboard/bot-activity";
import ChannelConfig from "@/components/dashboard/channel-config";
import QuickActions from "@/components/dashboard/quick-actions";
import { RefreshCw, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Dashboard() {
  const { toast } = useToast();

  const { data: stats, isLoading: statsLoading } = useQuery<BotStats>({
    queryKey: ["/api/bot/stats"],
  });

  const { data: prayers, isLoading: prayersLoading } = useQuery<Prayer[]>({
    queryKey: ["/api/prayers"],
  });

  const { data: activities, isLoading: activitiesLoading } = useQuery<BotActivity[]>({
    queryKey: ["/api/bot/activity"],
  });

  const handleRefreshBot = async () => {
    try {
      await apiRequest("POST", "/api/bot/refresh");
      await queryClient.invalidateQueries({ queryKey: ["/api/bot/activity"] });
      toast({
        title: "Bot Refreshed",
        description: "Bot status has been refreshed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to refresh bot status.",
        variant: "destructive",
      });
    }
  };

  if (statsLoading || prayersLoading || activitiesLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-discord-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
              <p className="text-gray-600">Manage your Prayer Bot and monitor activity</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                onClick={handleRefreshBot}
                className="bg-discord-primary text-white hover:bg-discord-secondary"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh Bot
              </Button>
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-gray-600" />
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-6 space-y-6">
          <StatsCards stats={stats} />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentPrayers prayers={prayers || []} />
            <BotActivityComponent activities={activities || []} />
          </div>
          
          <ChannelConfig />
          <QuickActions />
        </div>
      </main>
    </div>
  );
}
