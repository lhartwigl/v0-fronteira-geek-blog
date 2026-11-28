"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-border bg-secondary text-sm font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors"
    >
      {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
      {copied ? "E-mail copiado!" : "Copiar e-mail"}
    </button>
  )
}
