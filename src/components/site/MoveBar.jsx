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
      className="flex w-full max-w-[820px] flex-col gap-2 border border-ivory/35 bg-night/55 p-2 backdrop-blur-md md:flex-row md:items-stretch"
    >
      <label className="flex min-w-0 flex-1 flex-col justify-center px-4 py-2">
        <span className="text-[13px] text-ivory/75">Where are you moving?</span>
        <input
          value={place}
          onChange={(event) => setPlace(event.target.value)}
          placeholder="Denver, CO"
          autoComplete="off"
          className="mt-0.5 w-full bg-transparent text-[18px] text-ivory placeholder:text-ivory/50 focus:outline-none"
        />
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
