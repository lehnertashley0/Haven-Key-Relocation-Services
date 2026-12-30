import { Copy, ExternalLink } from "lucide-react";
import useAsync from "@/hooks/useAsync";
import { Card, PrimaryButton, QuietButton } from "@/components/admin/parts";
import { copyClientLink, getClientLink, turnOffClientLink } from "@/lib/clientLink";

export default function ClientLinkCard({ profileId, version }) {
  const { data: link, reload } = useAsync(() => getClientLink(profileId), [profileId, version]);
  const then = (action) => async () => {
    await action();
    reload();
  };

  return (
    <Card title="Link to send">
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        One private page with every home you shared with this client. It updates as you share more, and they
        don't need to sign in. Anyone who has the link can open it.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <PrimaryButton icon={Copy} onClick={then(() => copyClientLink(profileId))}>Copy link</PrimaryButton>
        {link && (
          <>
            <a
              href={`/homes/${link.token}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-[13px] font-medium text-ink hover:border-ink/30"
            >
              <ExternalLink className="h-4 w-4" /> Open it
            </a>
            <QuietButton onClick={then(() => turnOffClientLink(link))}>Turn link off</QuietButton>
          </>
        )}
      </div>
    </Card>
  );
}
