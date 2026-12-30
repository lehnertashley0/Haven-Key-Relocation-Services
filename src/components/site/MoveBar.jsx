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
      className="flex w-full max-w-[960px] flex-col gap-2 border border-ivory/35 bg-night/55 p-2 backdrop-blur-md md:flex-row md:items-stretch"
    >
      <label className="flex min-w-0 flex-1 flex-col justify-center px-4 py-2">
        <span className="text-[13px] text-ivory/75">Where are you moving?</span>
        <input
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Boise"
          autoComplete="off"
          className="mt-0.5 w-full bg-transparent text-[18px] text-ivory placeholder:text-ivory/50 focus:outline-none"
        />
      </label>

      <label className="flex flex-col justify-center border border-ivory/25 px-4 py-2">
        <span className="text-[13px] text-ivory/75">State</span>
        <select
          required
          value={state}
          onChange={(event) => setState(event.target.value)}
          className="mt-0.5 w-full cursor-pointer bg-transparent text-[18px] text-ivory focus:outline-none [&>option]:text-ink"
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

      <fieldset className="flex border border-ivory/25">
        <legend className="sr-only">Apartment or house</legend>
        {["Apartment", "House"].map((option) => (
          <label
            key={option}
            className="flex min-h-[52px] flex-1 cursor-pointer items-center justify-center px-6 text-[15px] text-ivory/80 transition-colors has-[:checked]:bg-ivory/20 has-[:checked]:text-ivory has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-champagne"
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

      <button type="submit" className="btn btn-light">
        Start my search
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}
