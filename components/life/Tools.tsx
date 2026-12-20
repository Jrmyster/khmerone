import { plans } from '../../lib/plans';
import { Calculator, Notebook, isBook } from './Planner';
import { Card, Practice } from './Practice';
import { VoiceTool } from './Speech';
import { Market, Land, Harvest } from './Calculators';
import { ClassList, Documents, Repair } from './Documents';
import { Records } from './Records';
import { Maths, Scam, Together } from './Learning';
import type { Props } from './shared';

const tools: Record<string, React.ComponentType<Props>> = {
  market: Market,
  land: Land,
  harvest: Harvest,
  cv: Documents,
  clinic: Documents,
  repair: Repair,
  class: ClassList,
  farm: Records,
  budget: Records,
  costs: Records,
  math: Maths,
  scam: Scam,
  reading: Together,
  family: Together,
};
export function Tools(props: Props) {
  const id = props.id;
  const Tool =
    tools[id] ||
    (Object.hasOwn(plans, id)
      ? Calculator
      : isBook(id)
        ? Notebook
        : ['meds', 'poster', 'contact'].includes(id)
          ? Card
          : ['listen', 'dictate'].includes(id)
            ? VoiceTool
            : Practice);
  return (
    <div className="life-panel">
      <Tool key={props.id} {...props} />
    </div>
  );
}
