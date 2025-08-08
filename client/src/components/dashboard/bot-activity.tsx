import { type BotActivity } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface BotActivityProps {
  activities: BotActivity[];
}

export default function BotActivityComponent({ activities }: BotActivityProps) {
  const getActivityColor = (action: string): string => {
    if (action.includes('Prayer request')) return 'bg-green-400';
    if (action.includes('reacted')) return 'bg-blue-400';
    if (action.includes('notification')) return 'bg-purple-400';
    if (action.includes('menu')) return 'bg-yellow-400';
    if (action.includes('cleared')) return 'bg-red-400';
    return 'bg-gray-400';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Bot Activity</h3>
      </div>
      <div className="p-6">
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No recent activity</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3">
                <div className={`w-2 h-2 ${getActivityColor(activity.action)} rounded-full mt-2`}></div>
                <div className="flex-1">
                  <p className="text-gray-900">{activity.action}</p>
                  <p className="text-sm text-gray-500">
                    {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
