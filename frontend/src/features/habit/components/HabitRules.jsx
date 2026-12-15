import { RotateCcw } from "lucide-react";
import Card from "@/components/ui/Card";

export default function HabitRules({ habit }) {
  const { description, thresholdValue, unit } = habit.toleranceRange;
  return (
    <div className="grid gap-4 sm:grid-cols-2" data-testid="habit-rules">
      <Card className="p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-secondary">Tolerance range</p>
        <p className="mt-3 text-text">{description}</p>
        <p className="mt-1 text-sm text-text-secondary">Minimum {thresholdValue} {unit} still counts as done.</p>
      </Card>
      <Card className="p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-secondary">Makeup actions</p>
        <ul className="mt-3 space-y-1.5">
          {habit.makeupActions.map((a) => (
            <li key={a} className="flex items-center gap-2.5 text-sm text-text">
              <RotateCcw className="h-3.5 w-3.5 shrink-0 text-warning" />{a}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
