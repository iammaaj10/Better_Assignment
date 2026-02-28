import { useState } from "react";
import Navbar from "./components/Navbar";
import CreateGroup from "./pages/CreateGroup";
import AddExpense from "./pages/AddExpense";
import Balances from "./pages/Balances";

export default function App() {
  const [step, setStep] = useState(1);
  const [group, setGroup] = useState(null);

  return (
    <>
      <Navbar step={step} setStep={setStep} />

      {step === 1 && (
        <CreateGroup
          onDone={(g) => {
            setGroup(g);
            setStep(2);
          }}
        />
      )}

      {step === 2 && (
        <AddExpense
          group={group}
          onBack={() => setStep(1)}
          onDone={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <Balances
          group={group}
          onBack={() => setStep(2)}
          onReset={() => {
            setGroup(null);
            setStep(1);
          }}
        />
      )}
    </>
  );
}