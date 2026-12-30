import { useState } from "react";
import { Plus } from "lucide-react";
import ShareListingDialog from "@/components/admin/ShareListingDialog";
import { PrimaryButton } from "@/components/admin/parts";
import { Input } from "@/components/ui/input";
import { readListingLink } from "@/lib/listingLink";

/** Paste a listing's link, check the details, and share it with a client. */
export default function AddFromLink({ clientId }) {
  const [link, setLink] = useState("");
  const [problem, setProblem] = useState("");
  const [home, setHome] = useState(null);

  const start = (event) => {
    event.preventDefault();
    const found = readListingLink(link);
    setProblem(found ? "" : "Paste the full link, starting with https://");
    setHome(found);
  };

  return (
    <>
      <form onSubmit={start} className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={link}
          onChange={(event) => setLink(event.target.value)}
          aria-label="Listing link"
          placeholder="Paste a link from Zillow, Apartments.com or any other site"
          required
          className="h-10 rounded-xl text-[13px]"
        />
        <PrimaryButton icon={Plus} type="submit">Add home</PrimaryButton>
      </form>
      {problem && <p role="alert" className="mt-2 text-[12.5px] text-destructive">{problem}</p>}
      {home && (
        <ShareListingDialog
          property={{ listing_type: "Rent", photos: [], ...home }}
          clientId={clientId}
          onClose={() => setHome(null)}
          onShared={() => setLink("")}
        />
      )}
    </>
  );
}
