import React from "react";
import {LayoutDashboard,Ticket,ShoppingBag,Award,PenLine,FileText,UserRound} from "lucide-react";

export function SupporterNavigation({tab,changeTab}){
  return <nav className="supporter-nav" aria-label="Supporter dashboard">{[[LayoutDashboard,"overview","Overview"],[Ticket,"tickets","My Tickets"],[ShoppingBag,"orders","Shop & orders"],[Award,"vote","Player of the Month"],[PenLine,"blog","Write a blog"],[FileText,"submissions","My submissions"],[UserRound,"profile","Profile"]].map(([Icon,id,label])=><button key={id} type="button" aria-pressed={tab===id} onClick={()=>changeTab(id)}><Icon size={18}/>{label}</button>)}</nav>;
}
