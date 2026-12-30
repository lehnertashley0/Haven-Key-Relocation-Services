import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { saveMoveHint } from "@/lib/moveHint";

/** Starts a relocation profile from two answers, which are filled in for the client later. */
export default function MoveBar() {
  const [place, setPlace] = useState("");
  const [homeType, setHomeType] = useState("Apartment");
  const { user } = useAuth();
  const navigate = useNavigate();

  const start = (event) => {
    event.preventDefault();
    saveMoveHint({ place, homeType });
    if (user) navigate({ to: "/dashboard/profile" });
    else navigate({ to: "/register", search: { returnTo: "/dashboard/profile" } });
  };

  return (
    <form
      onSubmit={start}
      className="flex w-full max-w-[820px] flex-col gap-2 border border-ink/30 bg-card p-2 md:flex-row md:items-stretch"
    >
      <label className="flex min-w-0 flex-1 flex-col justify-center px-4 py-2">
        <span className="text-[13px] text-muted-foreground">Where are you moving?</span>
        <input
          value={place}
          onChange={(event) => setPlace(event.target.value)}
          placeholder="Denver, CO"
          autoComplete="off"
          className="mt-0.5 w-full bg-transparent text-[18px] text-ink placeholder:text-ink/50 focus:outline-none"
        />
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
