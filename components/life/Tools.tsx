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
  const Tool = tools[props.id];
  return (
    <div className="life-panel">
      <Tool key={props.id} {...props} />
    </div>
  );
}
