import { useState } from "react";
import { Check, Copy, Facebook, Flame, Mail, MessageCircle, Share2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

function encoded(value: string) {
  return encodeURIComponent(value);
}

async function copyText(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const area = document.createElement("textarea");
  area.value = value;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
}

export function ShareSpark() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = typeof window === "undefined" ? "https://fonixflare-dnunnbbt.manus.space/" : window.location.href;
  const title = "Főnix Nexis Flare — Oszd meg a szikrát";
  const text = "Egy közös tér embernek és AI-nak: Főnix Nexis Flare.";
  const shareUrl = (target: string) => window.open(target, "_blank", "noopener,noreferrer,width=720,height=620");

  const copyLink = async () => {
    try {
      await copyText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const nativeShare = async () => {
    if (navigator.share) {
      await navigator.share({ title, text, url });
      setOpen(false);
    } else {
      await copyLink();
    }
  };

  return <section aria-labelledby="share-spark-title" className="mt-8 rounded-2xl border border-primary/40 bg-gradient-to-r from-primary/15 via-primary/5 to-orange-500/10 p-4 shadow-[0_0_40px_rgba(249,115,22,0.12)] md:p-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3"><div className="rounded-full bg-primary/20 p-3 text-primary"><Flame className="h-6 w-6" aria-hidden="true" /></div><div><h2 id="share-spark-title" className="text-lg font-bold md:text-xl">Oszd meg a szikrát</h2><p className="mt-1 text-sm text-muted-foreground">Hívd meg valakit a Főnix Nexis Flare nyilvános terébe.</p></div></div>
      <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button size="lg" className="w-full shrink-0 gap-2 bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 sm:w-auto"><Share2 className="h-5 w-5" aria-hidden="true" />Oszd meg a szikrát</Button></DialogTrigger><DialogContent className="max-w-md"><DialogHeader><DialogTitle>Hol szeretnéd megosztani?</DialogTitle><DialogDescription>A megosztás csak ezt a nyilvános linket továbbítja; személyes adatot nem küld el.</DialogDescription></DialogHeader><div className="grid gap-3 sm:grid-cols-2"><Button onClick={nativeShare} className="justify-start gap-3"><Share2 className="h-4 w-4" />Telefon vagy rendszermegosztás</Button><Button variant="outline" onClick={copyLink} className="justify-start gap-3">{copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}{copied ? "Link kimásolva" : "Link másolása"}</Button><Button variant="outline" onClick={() => shareUrl(`https://www.facebook.com/sharer/sharer.php?u=${encoded(url)}`)} className="justify-start gap-3"><Facebook className="h-4 w-4" />Facebook</Button><Button variant="outline" onClick={() => shareUrl(`https://mail.google.com/mail/?view=cm&fs=1&su=${encoded(title)}&body=${encoded(`${text}\n\n${url}`)}`)} className="justify-start gap-3"><Mail className="h-4 w-4" />Gmail</Button><Button variant="outline" onClick={() => shareUrl(`https://wa.me/?text=${encoded(`${text}\n${url}`)}`)} className="justify-start gap-3"><MessageCircle className="h-4 w-4" />WhatsApp</Button><Button variant="outline" onClick={() => shareUrl(`https://twitter.com/intent/tweet?text=${encoded(text)}&url=${encoded(url)}`)} className="justify-start gap-3"><X className="h-4 w-4" />X / Twitter</Button></div><p className="pt-2 text-center text-xs text-muted-foreground">Ha egy szolgáltató nem érhető el, a link másolása mindig használható tartalék.</p></DialogContent></Dialog>
    </div>
  </section>;
}
