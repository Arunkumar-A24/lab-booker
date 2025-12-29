import { LabZone, LAB_ZONES } from '@/types/booking';
import { Shield, AlertTriangle, Zap } from 'lucide-react';

interface LabSelectorProps {
  selectedLab: LabZone | null;
  onSelectLab: (lab: LabZone) => void;
}

const labIcons = {
  green: Shield,
  yellow: AlertTriangle,
  red: Zap,
};

export function LabSelector({ selectedLab, onSelectLab }: LabSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {LAB_ZONES.map((lab) => {
        const Icon = labIcons[lab.id];
        const isSelected = selectedLab === lab.id;

        return (
          <button
            key={lab.id}
            onClick={() => onSelectLab(lab.id)}
            className={`lab-card lab-card-${lab.id} ${isSelected ? 'selected' : ''} bg-card text-left`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  lab.id === 'green'
                    ? 'bg-[hsl(var(--lab-green)/0.15)]'
                    : lab.id === 'yellow'
                    ? 'bg-[hsl(var(--lab-yellow)/0.15)]'
                    : 'bg-[hsl(var(--lab-red)/0.15)]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    lab.id === 'green'
                      ? 'text-[hsl(var(--lab-green))]'
                      : lab.id === 'yellow'
                      ? 'text-[hsl(var(--lab-yellow))]'
                      : 'text-[hsl(var(--lab-red))]'
                  }`}
                />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{lab.name}</h3>
                <p className="text-sm text-muted-foreground">{lab.description}</p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
