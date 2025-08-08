import { Button } from "@/components/ui/button";
import { Hash, Save, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function ChannelConfig() {
  const { toast } = useToast();

  const channels = [
    {
      label: "Prayer Submission Channel",
      value: "#prayer-requests",
      status: "Active",
    },
    {
      label: "Notification Channel",
      value: "#prayer-notifications",
      status: "Active",
    },
    {
      label: "Greeting Channel",
      value: "#general",
      status: "Active",
    },
  ];

  const commands = [
    { emoji: "📖", label: "View", color: "bg-blue-100 text-blue-800" },
    { emoji: "🔢", label: "Count", color: "bg-purple-100 text-purple-800" },
    { emoji: "❓", label: "Help", color: "bg-yellow-100 text-yellow-800" },
    { emoji: "🗑️", label: "Clear", color: "bg-red-100 text-red-800" },
  ];

  const handleUpdateChannels = async () => {
    try {
      await apiRequest("POST", "/api/bot/activity", {
        action: "Channel configuration updated",
        userId: null,
        channelId: null,
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/bot/activity"] });
      toast({
        title: "Channels Updated",
        description: "Channel configuration has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update channel configuration.",
        variant: "destructive",
      });
    }
  };

  const handleTestBot = async () => {
    try {
      await apiRequest("POST", "/api/bot/test");
      await queryClient.invalidateQueries({ queryKey: ["/api/bot/activity"] });
      toast({
        title: "Bot Test Complete",
        description: "Bot functionality test completed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to test bot functionality.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Channel Configuration</h3>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {channels.map((channel) => (
            <div key={channel.label}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {channel.label}
              </label>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <Hash className="w-4 h-4 text-gray-500" />
                <span className="font-medium">{channel.value}</span>
                <span className="ml-auto text-sm text-green-600 font-medium">
                  {channel.status}
                </span>
              </div>
            </div>
          ))}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bot Commands
            </label>
            <div className="flex items-center space-x-2 mt-2">
              {commands.map((command) => (
                <span
                  key={command.label}
                  className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${command.color}`}
                >
                  {command.emoji} {command.label}
                </span>
              ))}
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex space-x-4">
          <Button
            onClick={handleUpdateChannels}
            className="bg-discord-primary text-white hover:bg-discord-secondary"
          >
            <Save className="w-4 h-4 mr-2" />
            Update Channels
          </Button>
          <Button
            onClick={handleTestBot}
            variant="outline"
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <Play className="w-4 h-4 mr-2" />
            Test Bot
          </Button>
        </div>
      </div>
    </div>
  );
}
