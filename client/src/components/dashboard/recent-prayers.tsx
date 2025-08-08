import { type Prayer } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface RecentPrayersProps {
  prayers: Prayer[];
}

export default function RecentPrayers({ prayers }: RecentPrayersProps) {
  const recentPrayers = prayers.slice(0, 5);

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .slice(0, 2);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Recent Prayer Requests</h3>
          <button className="text-discord-primary hover:text-discord-secondary text-sm font-medium">
            View All
          </button>
        </div>
      </div>
      <div className="p-6">
        {recentPrayers.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No prayer requests yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentPrayers.map((prayer) => (
              <div key={prayer.id} className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">
                    {getInitials(prayer.userName)}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{prayer.userName}</span>
                    <span className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(prayer.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-gray-700 mt-1">{prayer.content}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      📖 Prayer
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
