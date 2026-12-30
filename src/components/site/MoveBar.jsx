import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { saveMoveHint } from "@/lib/moveHint";
import { SERVICE_STATES } from "@/lib/serviceArea";

const ELSEWHERE = "elsewhere";

/** Starts a relocation profile from two answers, which are filled in for the client later. */
export default function MoveBar() {
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [homeType, setHomeType] = useState("Apartment");
  const { user } = useAuth();
  const navigate = useNavigate();

  const start = (event) => {
    event.preventDefault();
    if (state === ELSEWHERE) {
      navigate({ to: "/contact" });
      return;
    }
    saveMoveHint({ city, state, homeType });
    if (user) navigate({ to: "/dashboard/profile" });
    else navigate({ to: "/register", search: { returnTo: "/dashboard/profile" } });
  };

  return (
    <form
      onSubmit={start}
      className="grid w-full max-w-[640px] gap-2 border border-ink/30 bg-card p-2 sm:grid-cols-2"
    >
      <label className="flex min-w-0 flex-col justify-center border border-ink/20 px-4 py-2">
        <span className="text-[13px] text-muted-foreground">Where are you moving?</span>
        <input
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Boise"
          autoComplete="off"
          className="mt-0.5 w-full bg-transparent text-[18px] text-ink placeholder:text-ink/50 focus:outline-none"
        />
      </label>

      <label className="flex flex-col justify-center border border-ink/20 px-4 py-2">
        <span className="text-[13px] text-muted-foreground">State</span>
        <select
          required
          value={state}
          onChange={(event) => setState(event.target.value)}
          className="mt-0.5 w-full cursor-pointer bg-transparent text-[18px] text-ink focus:outline-none"
        >
          <option value="" disabled>
            Choose
          </option>
          {SERVICE_STATES.map(({ code, name }) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
          <option value={ELSEWHERE}>Another state</option>
        </select>
      </label>

      <fieldset className="flex border border-ink/20">
        <legend className="sr-only">Apartment or house</legend>
        {["Apartment", "House"].map((option) => (
          <label
            key={option}
            className="flex min-h-[52px] flex-1 cursor-pointer items-center justify-center px-5 text-[15px] text-ink/80 transition-colors has-[:checked]:bg-sage-deep has-[:checked]:text-ivory has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-champagne"
          >
            <input
              type="radio"
              name="home-type"
              value={option}
              checked={homeType === option}
              onChange={() => setHomeType(option)}
              className="sr-only"
            />
            {option}
          </label>
        ))}
      </fieldset>

      <button type="submit" className="btn btn-ink">
        Start my search
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}
