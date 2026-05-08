import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface StatCardProps {
  label: string;
  value: string | number;
  currentValue?: number;
  previousValue?: number;
  icon?: React.ReactNode;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  currentValue,
  previousValue,
  icon,
  className = '',
}) => {
  // Tính phần trăm thay đổi
  const getChangeInfo = () => {
    if (currentValue === undefined || previousValue === undefined) return null;
    if (previousValue === 0) return null; // tránh chia cho 0

    const change = ((currentValue - previousValue) / previousValue) * 100;
    const changeStr = Math.abs(change).toFixed(1) + '%';

    if (change > 0) {
      return { type: 'up', text: `+${changeStr}`, color: 'text-green-600', Icon: TrendingUp };
    } else if (change < 0) {
      return { type: 'down', text: `-${changeStr}`, color: 'text-red-500', Icon: TrendingDown };
    } else {
      return { type: 'same', text: '0%', color: 'text-gray-400', Icon: Minus };
    }
  };

  const changeInfo = getChangeInfo();

  return (
    <Card className={`${className}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground mb-1">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
            {changeInfo && (
              <div className={`flex items-center gap-1 mt-2 text-sm ${changeInfo.color}`}>
                <changeInfo.Icon className="h-4 w-4" />
                <span>{changeInfo.text} so với kỳ trước</span>
              </div>
            )}
          </div>
          {icon && (
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default StatCard;
