import React, { useEffect, useRef } from 'react';
import { FeedbackItem, Emotion } from '../types';
import { Card } from './ui/Card';
import { Chart } from 'chart.js/auto';
import { PieChartIcon } from './icons/PieChartIcon';

interface EmotionDistributionChartProps {
  feedbackItems: FeedbackItem[];
}

const EmotionDistributionChart: React.FC<EmotionDistributionChartProps> = ({ feedbackItems }) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;
    
    const isDarkMode = document.documentElement.classList.contains('dark');
    const textColor = isDarkMode ? 'rgb(203 213 225)' : 'rgb(51 65 85)';
    const gridColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

    const emotionCounts = feedbackItems.reduce((acc, item) => {
        acc[item.emotion] = (acc[item.emotion] || 0) + 1;
        return acc;
    }, {} as Record<Emotion, number>);

    const labels = Object.values(Emotion);
    const data = labels.map(label => emotionCounts[label] || 0);
    
    const backgroundColors: Record<Emotion, string> = {
        [Emotion.Anger]: 'rgba(239, 68, 68, 0.7)',
        [Emotion.Urgency]: 'rgba(249, 115, 22, 0.7)',
        [Emotion.Confusion]: 'rgba(234, 179, 8, 0.7)',
        [Emotion.Positive]: 'rgba(34, 197, 94, 0.7)',
        [Emotion.Neutral]: 'rgba(107, 114, 128, 0.7)',
    };
    
    const borderColors: Record<Emotion, string> = {
        [Emotion.Anger]: 'rgb(239, 68, 68)',
        [Emotion.Urgency]: 'rgb(249, 115, 22)',
        [Emotion.Confusion]: 'rgb(234, 179, 8)',
        [Emotion.Positive]: 'rgb(34, 197, 94)',
        [Emotion.Neutral]: 'rgb(107, 114, 128)',
    };

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }
    
    if (feedbackItems.length === 0) {
        return; // Don't draw an empty chart
    }

    chartInstance.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Feedback Count',
          data: data,
          backgroundColor: labels.map(l => backgroundColors[l]),
          borderColor: labels.map(l => borderColors[l]),
          borderWidth: 1,
        }],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            beginAtZero: true,
            ticks: {
              color: textColor,
              precision: 0, // Ensure whole numbers
            },
            grid: {
              color: gridColor,
            }
          },
          y: {
            ticks: {
              color: textColor,
            },
            grid: {
              display: false,
            }
          }
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            bodyFont: {
                size: 14,
            },
            callbacks: {
              label: function(context) {
                let label = context.dataset.label || '';
                if (label) {
                  label += ': ';
                }
                if (context.parsed.x !== null) {
                  label += context.parsed.x;
                }
                return label;
              }
            }
          }
        },
      },
    });

  }, [feedbackItems]);

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <PieChartIcon className="w-5 h-5 text-muted-foreground" />
        <h3 className="font-semibold text-foreground">Emotion Distribution</h3>
      </div>
      <div className="relative h-64">
        {feedbackItems.length > 0 ? (
          <canvas ref={chartRef}></canvas>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
             <p className="text-sm text-muted-foreground text-center">No data to display chart.</p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default EmotionDistributionChart;
