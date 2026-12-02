import React from "react";
import { Shield, UserRound, Vote, MapPin, Plus } from "lucide-react";
import "./club-shortcuts.css";

const links = [
  { label: "Admin portal", href: "https://calicut-fc-cms-git-engineering-phase-4-cms-rashidxxmhd.vercel.app", Icon: Shield },
  { label: "Fan portal", href: "/account", Icon: UserRound },
  { label: "Player voting", href: "#potm-title", Icon: Vote },
  { label: "Matchday guide", href: "#matchday-guide", Icon: MapPin },
];

export function ClubShortcuts() {
  return (
    <>
      <button className="club-shortcut-trigger" type="button" popoverTarget="club-shortcuts" aria-label="Club shortcuts" aria-controls="club-shortcuts">
        <span className="club-fab-seal" aria-hidden="true"><Plus size={14} strokeWidth={3} /></span>
        <img src="/crest.webp" alt="" width="36" height="42" />
      </button>
      <div role="navigation" id="club-shortcuts" popover="auto" aria-label="Club shortcuts">
        {links.map(({ label, href, Icon }, index) => (
          <a key={href} href={href} style={{ "--step": links.length - 1 - index }} onClick={event => event.currentTarget.closest("[popover]").hidePopover()}>
            <span className="club-fab-label">{label}</span>
            <span className="club-fab-disc"><Icon size={20} aria-hidden="true" /></span>
          </a>
        ))}
      </div>
    </>
  );
}
