import React from "react";

const assets = {
  Aster: "aster.svg",
  "Hyve Sports": "hyve.svg",
  "Peekay Steel Castings": "peekay.jpg",
  "IBS Software": "ibs.svg",
  "IBS Futurepoint": "futurepoint.svg",
};

export function SponsorLogo({ name }: { name: string }) {
  const file = Object.hasOwn(assets, name) ? assets[name as keyof typeof assets] : null;
  return file ? <img className="sponsor-logo" src={"/sponsors/" + file} alt={name} decoding="async" loading="lazy" /> : <strong>{name}</strong>;
}
