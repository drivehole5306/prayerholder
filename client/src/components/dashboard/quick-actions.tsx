import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Trash2, Bell, Download, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function QuickActions() {
  const { toast } = useToast();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleClearAllPrayers = async () => {
    try {
      await apiRequest("DELETE", "/api/prayers");
      await queryClient.invalidateQueries({ queryKey: ["/api/prayers"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/bot/stats"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/bot/activity"] });
      setShowConfirmDialog(false);
      toast({
        title: "Prayers Cleared",
        description: "All prayers have been cleared successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to clear prayers.",
        variant: "destructive",
      });
    }
  };

  const handleSendNotification = async () => {
    try {
      await apiRequest("POST", "/api/bot/send-notification");
      await queryClient.invalidateQueries({ queryKey: ["/api/bot/activity"] });
      toast({
        title: "Notification Sent",
        description: "Prayer notification has been sent successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send notification.",
        variant: "destructive",
      });
    }
  };

  const handleExportPrayers = async () => {
    try {
      const response = await fetch("/api/prayers");
      const prayers = await response.json();
      
      const dataStr = JSON.stringify(prayers, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `prayers-${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();

      await apiRequest("POST", "/api/bot/activity", {
        action: "Prayer data exported",
        userId: null,
        channelId: null,
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/bot/activity"] });
      
      toast({
        title: "Export Complete",
        description: "Prayer data has been exported successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export prayers.",
        variant: "destructive",
      });
    }
  };

  const handleViewLogs = async () => {
    try {
      await apiRequest("POST", "/api/bot/activity", {
        action: "Bot logs accessed",
        userId: null,
        channelId: null,
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/bot/activity"] });
      toast({
        title: "Logs Accessed",
        description: "Bot logs have been accessed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to access logs.",
        variant: "destructive",
      });
    }
  };

  const actions = [
    {
      icon: Trash2,
      label: "Clear All Prayers",
      color: "text-red-500",
      onClick: () => setShowConfirmDialog(true),
    },
    {
      icon: Bell,
      label: "Send Notification",
      color: "text-blue-500",
      onClick: handleSendNotification,
    },
    {
      icon: Download,
      label: "Export Prayers",
      color: "text-green-500",
      onClick: handleExportPrayers,
    },
    {
      icon: FileText,
      label: "View Logs",
      color: "text-purple-500",
      onClick: handleViewLogs,
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {actions.map((action) => (
            <Button
              key={action.label}
              variant="outline"
              className="flex items-center justify-center space-x-2 p-4 h-auto border-gray-200 hover:bg-gray-50"
              onClick={action.onClick}
            >
              <action.icon className={`w-5 h-5 ${action.color}`} />
              <span className="font-medium text-gray-700">{action.label}</span>
            </Button>
          ))}
        </div>
      </div>

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogDescription>
              Are you sure you want to clear all prayers? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex space-x-4 mt-6">
            <Button
              onClick={handleClearAllPrayers}
              className="flex-1 bg-red-500 text-white hover:bg-red-600"
            >
              Confirm
            </Button>
            <Button
              onClick={() => setShowConfirmDialog(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
