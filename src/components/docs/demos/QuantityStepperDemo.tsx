import { useState } from "react";
import QuantityStepper from "../../QuantityStepper";
import DocsDemoFrame from "./DocsDemoFrame";

function QuantityStepperDemo() {
  const [quantity, setQuantity] = useState(1);

  return (
    <DocsDemoFrame caption={`min=1, max=10 — currently ${quantity}`}>
      <QuantityStepper quantity={quantity} onChange={setQuantity} min={1} max={10} />
    </DocsDemoFrame>
  );
}

export default QuantityStepperDemo;
