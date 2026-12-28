import { Check, LockKeyhole } from "lucide-react";
import { badgeUrl } from "../data/catalog";

export function BadgeImage({
  id,
  name,
  earned,
  preview = false,
}: {
  id: string;
  name: string;
  earned: boolean;
  preview?: boolean;
}) {
  return (
    <div className={"badge-image " + (earned ? "earned" : "locked")}>
      <img
        src={badgeUrl(id, !earned && !preview)}
        alt={name + (earned ? ", earned" : ", not yet earned")}
        width="512"
        height="512"
      />
      <span aria-hidden="true">
        {earned ? <Check size={17} strokeWidth={3} /> : <LockKeyhole size={14} />}
      </span>
    </div>
  );
}
